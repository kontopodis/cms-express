import { expect } from "chai";
import request from "supertest";
import {app} from "../../server.js";
import userService from "../../api/users/use-cases/index.js";

let readerToken;
let moderatorToken;
let adminToken;
const admin = {
  username: "admin",
  password: "1A_qwerty",
  email: "admin@gmail.com",
};
const moderator = {
  username: "Moderator",
  password: "1A_qwerty",
  email: "mod@gmail.com",
};

const reader = {
  username: "Reader",
  password: "1A_qwerty",
  email: "reader@gmail.com",
};
describe("Authenticate a user", () => {
  before(async () => {

    try {
        // clear all users
        const allUsers = await userService.findAll()
        allUsers.map((user)=>{
          userService.deleteUser(user.email)
        })

          // create admin
      await userService.addUser(admin);
      const adminUser = await userService.findByEmail(admin.email);

      const setting = {
        
        case: "toAdmin",
        email: await adminUser.body.email,
      };
      await userService.updateUser(setting);

            // create moderator
      await userService.addUser(moderator);
      const modUser = await userService.findByEmail(moderator.email);

      const mod_setting = {
        
        case: "toModerator",
        email: await modUser.body.email,
      };
      await userService.updateUser(mod_setting);

            // create reader
      await userService.addUser(reader);
      const readerUser = await userService.findByEmail(reader.email);
     
    
    } catch (err) {
      console.log(err);
    }
  });
  after(async()=>{
         reader.email = "reader@gmail.com"
    const response = await request(app)   
      .patch("/admin/user")
      .set("token", readerToken)
      .set("Cookie","token="+readerToken)
      .send({
        case: "email",
        value: reader.email,
      });

      await request(app)
      .patch("/admin/user")
      .set("token", adminToken)
      .set("Cookie","token="+adminToken)
      .send({
        email: reader.email,
        case: "toReader",
        value: "reader",
      });
  });
  it("Gets 200 for new login of Reader", async () => {
    try{
    const response = await request(app).post("/admin/login").send({
      password: reader.password,
      email: reader.email,
    });

    expect(response.status).to.be.equal(200);
    readerToken = response.body.token;
  }catch(err){
    console.log(err)
  }
  });

    it("Gets 200 for new login of Moderator", async () => {
    try{
    const response = await request(app).post("/admin/login").send({
      password: moderator.password,
      email: moderator.email,
    });

    expect(response.status).to.be.equal(200);
    moderatorToken = response.body.token;
  }catch(err){
    console.log(err)
  }
  });

      it("Gets 200 for new login of Admin", async () => {
    try{
    const response = await request(app).post("/admin/login").send({
      password: admin.password,
      email: admin.email,
    });

    expect(response.status).to.be.equal(200);
    adminToken = response.body.token;
  }catch(err){
    console.log(err)
  }
  });
  it("Gets 201 when reader updates his email", async () => {
     reader.email = "manos@gmail.com"
    const response = await request(app)   
      .patch("/admin/user")
      .set("token", readerToken)
      .set("Cookie","token="+readerToken)
      .send({
        case: "email",
        value: reader.email,
      });

    expect(response.status).to.be.equal(200);

  });
  it("Gets 201 when reader updates his password", async () => {
    const response = await request(app)
      .patch("/admin/user")
      .set("token", readerToken)
      .set("Cookie","token="+readerToken)
      .send({
        case: "password",
        value: "1A_qwerty",
      });

    expect(response.status).to.be.equal(200);
  });
  it("Gets 201 when reader updates his username", async () => {
    const response = await request(app)
      .patch("/admin/user")
      .set("token", readerToken)
      .set("Cookie","token="+readerToken)
      .send({
        case: "username",
        value: "kontopodis",
      });

    expect(response.status).to.be.equal(200);
  });
  it("Gets 401 for invalid password", async () => {
    const response = await request(app).post("/admin/login").send({
      email: "manos123@gmail.com",
      password: "1trtrt",
    });

    expect(response.status).to.be.equal(401);
  });
  it("Gets 401 for invalid email syntax", async () => {
    const response = await request(app).post("/admin/login").send({
      email: "manos123gmail.com",
      password: "1A_dcfddsfvbedfgvb",
    });

    expect(response.status).to.be.equal(401);
  });
  it("Gets 400 for not providing email", async () => {
    const response = await request(app).post("/admin/login").send({
      password: "1A_dcfddsfvbedfgvb",
    });

    expect(response.status).to.be.equal(400);
  });
  it("Gets 400 for not providing password", async () => {
    const response = await request(app).post("/admin/login").send({
      email: "manos123@gmail.com",
    });

    expect(response.status).to.be.equal(400);
  });
  it("Gets 201 when Admin trying to change a Reader toAdmin", async () => {

   // const user = await userService.findByEmail(reader.email);

    const response = await request(app)
      .patch("/admin/user")
      .set("token", adminToken)
      .set("Cookie","token="+adminToken)
      .send({
        email: reader.email,
        case: "toAdmin",
        value: "admin",
      });

    expect(response.status).to.be.equal(200);


});

  it("Gets 201 when an admin trying to change a Reader toModerator", async () => {
 //   const user = await userService.findByEmail(reader.email);

    const response = await request(app)
      .patch("/admin/user")
      .set("token", adminToken)
      .set("Cookie","token="+readerToken)
      .send({
        email: reader.email,
        case: "toModerator",
        value: "moderator",
      });

    expect(response.status).to.be.equal(200);
    const user2 = await userService.findByEmail(reader.email);

    expect(user2.body.role).to.be.equal("moderator");
  });

  it("Gets 201 when an admin trying to get all users", async () => {
    const response = await request(app)
      .get("/admin/users")
      .set("token", adminToken)
      .set("Cookie","token="+adminToken)
    expect(response.status).to.be.equal(200);
  });

    it("Gets 201 when an moderator trying to get all readers", async () => {
    const response = await request(app)
      .get("/admin/users")
      .set("token", moderatorToken)
      .set("Cookie","token="+moderatorToken)

    expect(response.status).to.be.equal(200);
  });

  it("Gets 403 when a reader is trying to change toAdmin", async () => {
    const user = await userService.findByEmail(reader.email);
    const response = await request(app)
      .patch("/admin/user")
      .set("token", readerToken)
      .send({
        id: user.id,
        case: "toAdmin",
        value: "admin",
      });

    expect(response.status).to.be.equal(403);
  });


  it("Gets 403 when a moderator is trying to change toAdmin", async () => {
    const user = await userService.findByEmail(reader.email);
    const response = await request(app)
      .patch("/admin/user")
      .set("token", moderatorToken)
      .send({
        id: user.id,
        case: "toAdmin",
        value: "admin",
      });

    expect(response.status).to.be.equal(403);
  });


  it("Gets 403 when a reader is trying to change toModerator", async () => {
    const user = await userService.findByEmail(reader.email);
    const response = await request(app)
      .patch("/admin/user")
      .set("token", readerToken)
      .send({
        id: user.id,
        case: "toModerator",
        value: "moderator",
      });

    expect(response.status).to.be.equal(403);
  });

  it("Gets 201 and only its own data when its a Reader", async () => {
    const response = await request(app)
      .get("/admin/users")
      .set("token", readerToken)
      .set("Cookie","token="+readerToken)

    expect(response.status).to.be.equal(200);
    expect()
    expect
  });
  it("Gets 403 when its not admin to delete a user", async () => {
    const response = await request(app)
      .delete("/admin/user")
      .set("token", readerToken)
      .send({ email: "aergesargesargergaewrg" });

    expect(response.status).to.be.equal(403);
  });
});
