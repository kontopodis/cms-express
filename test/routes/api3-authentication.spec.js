import { expect } from "chai";
import request from "supertest";
import { app } from "../../server/server.js";
import userService from "../../server/api/users/use-cases/index.js";
import {
  createAuthenticatedTestUser,
  deleteAuthenticatedTestUsers,
} from "../helpers/auth-fixtures.js";

describe("User authentication and authorization routes", () => {
  let reader;
  let moderator;
  let admin;

  before(async () => {
    reader = await createAuthenticatedTestUser("reader");
    moderator = await createAuthenticatedTestUser("moderator");
    admin = await createAuthenticatedTestUser("admin");
  });

  after(async () => {
    await deleteAuthenticatedTestUsers(reader, moderator, admin);
  });

  it("allows a reader to log in", async () => {
    const response = await request(app).post("/api/login").send({
      email: reader.email,
      password: reader.password,
    });

    expect(response.status).to.equal(200);
    expect(response.body.token).to.be.a("string");
  });

  it("allows a moderator to log in", async () => {
    const response = await request(app).post("/api/login").send({
      email: moderator.email,
      password: moderator.password,
    });

    expect(response.status).to.equal(200);
    expect(response.body.token).to.be.a("string");
  });

  it("allows an administrator to log in", async () => {
    const response = await request(app).post("/api/login").send({
      email: admin.email,
      password: admin.password,
    });

    expect(response.status).to.equal(200);
    expect(response.body.token).to.be.a("string");
  });

  it("lets a reader update their email", async () => {
    const updatedEmail = `updated-${reader.id}@example.com`;
    const response = await request(app)
      .patch("/api/user")
      .set("token", reader.token)
      .set("Cookie", `token=${reader.token}`)
      .send({ case: "email", value: updatedEmail });

    expect(response.status).to.equal(200);
    reader.email = updatedEmail;
  });

  it("lets a reader update their password", async () => {
    const response = await request(app)
      .patch("/api/user")
      .set("token", reader.token)
      .set("Cookie", `token=${reader.token}`)
      .send({ case: "password", value: "1A_qwerty" });

    expect(response.status).to.equal(200);
  });

  it("lets a reader update their username", async () => {
    const response = await request(app)
      .patch("/api/user")
      .set("token", reader.token)
      .set("Cookie", `token=${reader.token}`)
      .send({ case: "username", value: `updated-${reader.id}` });

    expect(response.status).to.equal(200);
  });

  it("rejects login with an invalid password", async () => {
    const response = await request(app).post("/api/login").send({
      email: reader.email,
      password: "invalid",
    });

    expect(response.status).to.equal(401);
  });

  it("rejects login with an invalid email", async () => {
    const response = await request(app).post("/api/login").send({
      email: "not-an-email",
      password: reader.password,
    });

    expect(response.status).to.equal(401);
  });

  it("requires an email to log in", async () => {
    const response = await request(app)
      .post("/api/login")
      .send({ password: reader.password });

    expect(response.status).to.equal(400);
  });

  it("requires a password to log in", async () => {
    const response = await request(app)
      .post("/api/login")
      .send({ email: reader.email });

    expect(response.status).to.equal(400);
  });

  it("allows an administrator to promote a user to admin", async () => {
    const response = await request(app)
      .patch("/api/user")
      .set("token", admin.token)
      .set("Cookie", `token=${admin.token}`)
      .send({
        email: reader.email,
        case: "toAdmin",
        value: "admin",
      });

    expect(response.status).to.equal(200);
  });

  it("allows an administrator to promote a user to moderator", async () => {
    const response = await request(app)
      .patch("/api/user")
      .set("token", admin.token)
      .set("Cookie", `token=${admin.token}`)
      .send({
        email: reader.email,
        case: "toModerator",
        value: "moderator",
      });

    expect(response.status).to.equal(200);
    const user = await userService.findByEmail(reader.email);
    expect(user.body.role).to.equal("moderator");
  });

  it("allows an administrator to list users", async () => {
    const response = await request(app)
      .get("/api/users")
      .set("token", admin.token)
      .set("Cookie", `token=${admin.token}`);

    expect(response.status).to.equal(200);
    expect(response.body.map(({ id }) => id)).to.include(reader.id);
  });

  it("allows a moderator to list reader accounts", async () => {
    const response = await request(app)
      .get("/api/users")
      .set("token", moderator.token)
      .set("Cookie", `token=${moderator.token}`);

    expect(response.status).to.equal(200);
    expect(response.body).to.be.an("array");
    expect(response.body.every(({ role }) => role === "reader")).to.equal(true);
  });

  it("returns only the reader's own account and hides its password", async () => {
    const response = await request(app)
      .get("/api/users")
      .set("token", reader.token)
      .set("Cookie", `token=${reader.token}`);

    expect(response.status).to.equal(200);
    expect(response.body).to.have.lengthOf(1);
    expect(response.body[0].id).to.equal(reader.id);
    expect(response.body[0].password).to.equal("HasBeenRemoved");
  });

  it("does not allow a reader to promote an account", async () => {
    const response = await request(app)
      .patch("/api/user")
      .set("token", reader.token)
      .set("Cookie", `token=${reader.token}`)
      .send({
        email: reader.email,
        case: "toAdmin",
        value: "admin",
      });

    expect(response.status).to.equal(403);
  });

  it("does not allow a moderator to promote an account to admin", async () => {
    const response = await request(app)
      .patch("/api/user")
      .set("token", moderator.token)
      .set("Cookie", `token=${moderator.token}`)
      .send({
        email: reader.email,
        case: "toAdmin",
        value: "admin",
      });

    expect(response.status).to.equal(403);
  });

  it("does not allow a moderator to promote an account to moderator", async () => {
    const response = await request(app)
      .patch("/api/user")
      .set("token", moderator.token)
      .set("Cookie", `token=${moderator.token}`)
      .send({
        email: reader.email,
        case: "toModerator",
        value: "moderator",
      });

    expect(response.status).to.equal(403);
  });

  it("does not allow a reader to delete a user", async () => {
    const response = await request(app)
      .delete("/api/user")
      .set("token", reader.token)
      .set("Cookie", `token=${reader.token}`)
      .send({ email: moderator.email });

    expect(response.status).to.equal(403);
  });
});
