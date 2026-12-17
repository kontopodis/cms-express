import request from "supertest";
import jwt from "../../server/modules/jwt/index.js";
import { app } from "../../server/server.js";
import modules from "../../server/api/modules/index.js";
import userService from "../../server/api/users/use-cases/index.js";

/**
 * Creates a unique test account, optionally promotes it, and logs it in.
 *
 * @param {"reader"|"moderator"|"admin"} role - Role to assign to the account.
 * @returns {Promise<Object>} Account details and its authenticated session token.
 */
const createAuthenticatedTestUser = async (role = "reader") => {
  const suffix = modules.createId();
  const account = {
    username: `test-user-${suffix}`,
    password: "1A_qwerty",
    email: `test-user-${suffix}@example.com`,
  };
  let created = false;
  let token;

  try {
    const creation = await userService.addUser(account);
    if (creation.statusCode !== 201) {
      throw new Error(`Could not create test user: ${creation.statusCode}`);
    }
    created = true;

    if (role === "admin" || role === "moderator") {
      const promotion = await userService.updateUser({
        case: role === "admin" ? "toAdmin" : "toModerator",
        email: account.email,
      });
      if (promotion.statusCode !== 200) {
        throw new Error(`Could not promote test user: ${promotion.statusCode}`);
      }
    } else if (role !== "reader") {
      throw new Error(`Unsupported test user role: ${role}`);
    }

    const user = await userService.findByEmail(account.email);
    if (!user.body?.id) {
      throw new Error("Created test user could not be retrieved");
    }

    const login = await request(app).post("/api/login").send({
      email: account.email,
      password: account.password,
    });
    if (login.status !== 200 || !login.body.token) {
      throw new Error(`Could not log in test user: ${login.status}`);
    }
    token = login.body.token;

    return {
      ...account,
      id: user.body.id,
      token,
    };
  } catch (error) {
    if (token) {
      jwt.deleteToken(token);
    }
    if (created) {
      await userService.deleteUser(account.email);
    }
    throw error;
  }
};

/**
 * Removes the supplied test accounts and their cached session tokens.
 *
 * @param {...Object} accounts - Accounts returned by createAuthenticatedTestUser.
 * @returns {Promise<void>}
 */
const deleteAuthenticatedTestUsers = async (...accounts) => {
  for (const account of accounts) {
    if (!account) {
      continue;
    }
    if (account.token) {
      jwt.deleteToken(account.token);
    }
    await userService.deleteUser(account.email);
  }
};

export { createAuthenticatedTestUser, deleteAuthenticatedTestUsers };
