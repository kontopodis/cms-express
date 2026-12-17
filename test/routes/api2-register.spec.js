import { expect } from "chai"
import request from "supertest"
import {app} from "../../server/server.js"
import modules from "../../server/api/modules/index.js"
import userService from "../../server/api/users/use-cases/index.js"

const suffix = modules.createId();
const email = `registration-${suffix}@example.com`;
const username = `registration-${suffix}`;
let userWasCreated = false;

describe("Register a user", () => {
  after(async () => {
    if (userWasCreated) {
      await userService.deleteUser(email);
    }
  });

  it("Gets 400 for invalid password", async () => {
    const response = await request(app).post("/api/user").send({
      username,
      password: "1trtrt",
      email,
    });

    expect(response.status).to.be.equal(400);
  });
  it("Gets 400 for invalid email syntax", async () => {
    const response = await request(app).post("/api/user").send({
      username,
      password: "1A_dcfddsfvbedfgvb",
      email: `invalid-${suffix}@example`,
    });

    expect(response.status).to.be.equal(400);
  });
  it("Gets 201 for new user", async () => {
    const response = await request(app).post("/api/user").send({
      username,
      password: "1A_qwerty",
      email,
    });

    expect(response.status).to.be.equal(201);
    userWasCreated = true;
  });
  
  it("Gets 409 when trying to register a user with an existing email",async ()=>{
    const response = await request(app).post("/api/user").send({
      username,
      password: "1A_qwerty",
      email,
    });

    expect(response.status).to.be.equal(409);
  })
});
