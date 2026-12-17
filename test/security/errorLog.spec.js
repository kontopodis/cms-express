import { expect } from "chai";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import request from "supertest";
import ErrorLog from "../../server/modules/errorLog/errorLog.js";
import { app } from "../../server/server.js";
import {
  createAuthenticatedTestUser,
  deleteAuthenticatedTestUsers,
} from "../helpers/auth-fixtures.js";

describe("Error log", () => {
  let admin;
  let previousLogPath;
  let temporaryLogDirectory;

  before(async () => {
    previousLogPath = process.env.ERROR_LOG_PATH;
    temporaryLogDirectory = await fs.mkdtemp(
      path.join(os.tmpdir(), "cms-express-error-log-")
    );
    process.env.ERROR_LOG_PATH = `${temporaryLogDirectory}${path.sep}`;
    admin = await createAuthenticatedTestUser("admin");
  });

  after(async () => {
    await deleteAuthenticatedTestUsers(admin);
    process.env.ERROR_LOG_PATH = previousLogPath;
    await fs.rm(temporaryLogDirectory, { recursive: true, force: true });
  });

  it("writes an error to the configured log", () => {
    const result = ErrorLog.newError("Test error entry");
    expect(result.error).to.equal("None");
  });

  it("returns log files with structured error entries", () => {
    const files = ErrorLog.getLogs();
    expect(files).to.have.lengthOf(1);
    expect(files[0].data.errors).to.be.an("array").that.is.not.empty;
  });

  it("serves log entries to an administrator", async () => {
    const response = await request(app)
      .get("/api/logs")
      .set("token", admin.token)
      .set("Cookie", `token=${admin.token}`);

    expect(response.status).to.equal(200);
    expect(response.body).to.be.an("array").with.lengthOf(1);
  });
});