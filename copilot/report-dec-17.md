# CMS Express Security and Development Review

**Review date:** 2026-12-17  
**Scope:** Static review of application, API, database, authentication, frontend, configuration, and test code. This is not a penetration test or a production-environment assessment.

## Executive Summary

Do not expose this application to the public internet until task authorization, default administrator credentials, stored HTML rendering, and middleware ordering are addressed. The current task API allows unauthenticated reads and mutations across users' tasks. The article renderer outputs stored HTML as markup after explicitly unescaping it, creating a stored cross-site scripting path. A fresh database is seeded with a known administrator password.

The production dependency audit also reports **5 vulnerabilities: 3 moderate, 1 high, and 1 critical**. The most urgent reported chain includes vulnerable transitive `tar` versions. The existing security test suite has only one active test and does not cover these paths.

## Prioritized Findings

### Critical: Default administrator credentials

On a fresh database, setup creates `admin@gmail.com` with the fixed password `1A_qwerty` and promotes that account to administrator. Anyone who knows this source-level credential can take over a fresh installation. See [server/setup.js](../server/setup.js#L61).

**Do next:** Remove the fixed credential. Require an initial password supplied securely at deployment or generate a one-time random credential, force rotation at first login, and never print it to logs. Ensure the bootstrap path cannot recreate an account with a known password.

### High: Task endpoints have no authentication or ownership enforcement

The task router registers create, read, update, and delete handlers without `jwtMiddleware` or equivalent authorization. Controllers accept caller-supplied `userId` or task IDs, including listing all tasks and deleting every task for a supplied user ID. See [server/api/task/index.js](../server/api/task/index.js#L22), [getTasksByUserId.js](../server/api/task/controller/getTasksByUserId.js#L10), and [deleteTasksByUserId.js](../server/api/task/controller/deleteTasksByUserId.js#L10). The tests explicitly expect task routes to work without authentication.

**Do next:** Require authentication on all private task routes. Derive the acting user ID from the authenticated session, never from request data. Enforce ownership in the use case or database query for every read, update, position/status change, and delete. Keep any administrative override explicit and tested.

### High: Stored article HTML is rendered without sanitization

Article input is escaped when saved, but `/post` unescapes it and the Pug template emits it with `!= content`, which bypasses Pug's normal HTML escaping. A malicious or compromised privileged account can store markup that runs in visitors' browsers. The local Ollama article generator also produces HTML for this same content path. See [server/pugRoutes/index.js](../server/pugRoutes/index.js#L6) and [server/views/article.pug](../server/views/article.pug#L13).

**Do next:** Decide whether articles are plain text or trusted rich HTML. For plain text, keep it escaped end-to-end and use Pug's escaped interpolation. If rich HTML is required, sanitize with a maintained allowlist sanitizer immediately before rendering; do not rely on escaping followed by unescaping. Add stored-XSS regression tests for event handlers, script URLs, and unsafe elements.

### High: IP filtering and rate limiting are mounted after the routes

The Express app registers API, page, and not-found handlers in [server/server.js](../server/server.js#L29). The entry point attaches IP filtering and rate limiting only after importing that already-configured app, at [index.js](../index.js#L25). For requests handled by an earlier route, these later middleware functions are never reached. This leaves login and other routes without the intended throttling/filtering.

**Do next:** Register security middleware before static files and all routers, then verify ordering with integration tests. Apply endpoint-specific rate limits to login and account-creation routes and test actual response behavior under repeated requests.

### High: JWT secret has a source-code fallback; verification result is not checked

If `JWT_KEY` is absent, signing and verification use a fixed secret committed in source: [server/modules/jwt/jwt.js](../server/modules/jwt/jwt.js#L11). Separately, `verifyAccessToken()` returns an object for both valid and invalid tokens, while the middleware only checks that the result object is truthy. Thus the middleware does not enforce the returned `success` value; cached-token lookup currently provides an additional gate, but expiration and invalid-signature results should still be rejected explicitly. See [server/modules/jwt/jwt.js](../server/modules/jwt/jwt.js#L28) and [server/middlewares/jwt-middlesware.js](../server/middlewares/jwt-middlesware.js#L12).

**Do next:** Fail startup when a strong `JWT_KEY` is missing; remove the fallback and rotate any deployed key. Make verification return a boolean or require `result.success === true`, set an explicit allowed algorithm, and test expired, malformed, tampered, and revoked tokens.

### High: Authentication uses incompatible cookie and header token paths

The protected middleware reads only `req.cookies.token` ([jwt-middlesware.js](../server/middlewares/jwt-middlesware.js#L6)). The React login stores the returned token in application state and sends it through Axios headers, while the API login returns the token in its JSON body ([App.jsx](../server/frontend/src/App.jsx#L50)). This means the frontend's protected API calls do not satisfy the middleware's cookie requirement. The server-rendered login sets a cookie without `HttpOnly`, `Secure`, or `SameSite` options ([server/pugRoutes/index.js](../server/pugRoutes/index.js#L35)).

**Do next:** Choose one authentication transport and use it consistently. Prefer an `HttpOnly`, `Secure`, appropriately `SameSite` cookie for browser sessions, with CSRF protection for state-changing requests, or use a well-defined bearer-token header. Do not mix the two silently; test browser login through every protected workflow.

### Medium: Production error-log path is inconsistent

Production sets `ERROR_LOG_PATH` to `errorLog` without a trailing separator ([index.js](../index.js#L19)). The logger concatenates that value directly with the filename, while the reader treats it as a directory. This can write production logs beside the directory and make report retrieval fail. The logger also performs synchronous filesystem I/O in request paths ([newError.js](../server/modules/errorLog/newError.js#L11)).

**Do next:** Use `path.join()` and one configured directory path; create/validate that directory at startup. Use asynchronous writes or a structured logging library with rotation, access controls, retention limits, and redaction of tokens, passwords, and personal data. Handle malformed log files without crashing report requests.

### Medium: Production dependency audit reports known vulnerabilities

`npm audit --omit=dev` reported five advisories in the production dependency tree, including vulnerable `tar`, `glob`, and `semver` transitive packages. The report lists fixes as available; the critical `tar` findings involve unsafe archive extraction behavior. This is a supply-chain and build/install risk; exploitability in this application depends on whether affected extraction paths process attacker-controlled archives.

**Do next:** Review the full audit tree, update the direct dependency that brings each vulnerable package, regenerate and commit the lockfile, then run tests, native-module install/build checks, and the audit again. Avoid applying a broad dependency update without reviewing breaking changes.

### Medium: Fresh database initialization is not awaited

`createTables()` schedules callback-based `client.run()` calls but does not await their completion before its promise resolves; `createAdmin()` is then started immediately. The HTTP server also starts without awaiting database readiness. Fresh installs can race schema creation, seeding, and incoming requests. See [server/setup.js](../server/setup.js#L24) and [index.js](../index.js#L27).

**Do next:** Use promise-based SQLite operations, apply schema migrations in a transaction, enable and verify `PRAGMA foreign_keys = ON` on each connection, and await initialization before calling `listen()`. Add tests for empty, partially migrated, and interrupted databases.

### Medium: Security test coverage is too narrow

The security script currently runs one active `/article` input test; login attack tests are commented out, and there are no tests enforcing task ownership or private task routes. See [test/security/index.sec.js](../test/security/index.sec.js#L1).

**Do next:** Add authorization tests for every task operation and user/role boundary, token-expiry/revocation tests, rate-limit tests, and HTML sanitization tests. Make security tests part of CI and treat failures as release blockers.

### Low: Error path in user creation references an undefined logger

The create-user controller calls `ErrorLog.newError()` in its catch block but does not import `ErrorLog`; the original exception can therefore be replaced by a `ReferenceError`. It also returns `403` for missing registration fields instead of a client-input response. See [createUser.js](../server/api/users/controller/createUser.js#L19) and [createUser.js](../server/api/users/controller/createUser.js#L22).

**Do next:** Import/use the shared logger or centralize error handling, return `400` for invalid input, and add tests that exercise the exception path.

## Development and Reliability Improvements

1. **Fix project scripts and onboarding docs.** The root `setup` script runs `node setup.js`, but the setup module is at `server/setup.js`; the documented `npm run setup` path will fail unless a root setup file exists. Update the script and replace stale “to do” documentation with current setup steps. See [package.json](../package.json#L12) and [development.md](../development.md).
2. **Fix the frontend build.** `npm --prefix server/frontend run build` currently fails because the browser bundle resolves the `ollama` package entry that imports `node:fs`. Use the package's browser entry/client or move Ollama calls behind a server endpoint; avoid importing Node-only APIs into React.
3. **Correct static asset resolution.** `express.static("public")` resolves from the process working directory, but the project's static files are under `server/public`. Use an absolute path based on `import.meta.url` and test that CSS/JS assets return successfully from the production start command.
4. **Validate configuration at startup.** Require valid `NODE_ENV`, database path, signing key, log directory, and port. Replace typo-prone string modes with a validated configuration module; avoid silently starting with empty/undefined values.
5. **Add baseline HTTP hardening.** Use an explicit CORS origin allowlist, request body size limits, security headers (for example Helmet with a suitable CSP), and consistent error responses. Do not treat CORS as an authorization control.
6. **Centralize request validation and authorization.** Define schemas for API inputs, normalize IDs/emails once, and keep authorization checks in use cases/data access so alternate routes cannot bypass them.
7. **Improve database lifecycle and operations.** Add versioned migrations, backups/restore tests, indexes for common task/article queries, and a single managed connection/pool strategy. Ensure foreign-key enforcement is enabled rather than relying only on schema declarations.
8. **Improve frontend/API separation.** Keep server credentials and model integration server-side, remove demo credentials from the login UI, handle loading/error states, and avoid logging full responses or user/session data to the browser console.
9. **Automate quality gates.** Add CI jobs for `npm test`, `npm run security`, frontend build, dependency audit, linting, and formatting. Set coverage expectations for authentication, authorization, error handling, and persistence.

## Verification Performed

- `npm test`: **203 passing**.
- `npm run security`: **1 passing**, but coverage is limited to one active test.
- `npm audit --omit=dev`: **5 vulnerabilities reported** (3 moderate, 1 high, 1 critical).
- `npm --prefix server/frontend run build`: **fails** in the existing Ollama/browser dependency path because `node:fs` is not available in the browser bundle.
- `git diff --check`: passed.

## Suggested Order of Work

1. Remove default credentials and make JWT configuration fail closed.
2. Protect task routes and enforce authenticated-user ownership.
3. Close the stored-XSS path with safe rendering/sanitization.
4. Move security middleware before routes and fix cookie/header consistency.
5. Update vulnerable dependencies and establish security CI coverage.
6. Make DB initialization, logging, setup scripts, and frontend builds reliable.
