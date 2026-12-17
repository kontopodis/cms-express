import userDB from "../server/api/users/data-access/index.js"
import Id from "../server/api/modules/id.js"
import { expect } from "chai"
import makeUser from "../server/api/users/user/index.js"

  describe("Database Tests", () => {
    after("Cleaning up", async () => {
      const db = userDB
      await db.deleteUserByEmail(validUser.email);
      expect(await db.findByEmail(validUser.email)).to.equal(undefined);
    });
    const suffix = Id.createId().toString();
    const validUser = {
      id: suffix,
      username: `data-test-${suffix}`,
      password: "1_aAhsbx2",
      createdOn: Date.now().toString(),
      role: "admin",
      salt: "active",
      email: `data-test-${suffix}@example.com`,
      lastLogin: Date.now().toString(),
    };

    it("Inserts a user ", async () => {
      const db = userDB
      const user = makeUser(validUser);
      const id = user.getId();
      expect(id).to.be.equal(validUser.id);
      let result = await db.addUser(user);
      let userInDB = await db.findByEmail(user.getEmail());
      expect(await userInDB.id).to.be.equal(id);
      expect(result).to.be.a("object");
    });

    it("Gives back users", async () => {
      const db = userDB
      let users = await db.findAll();
      expect(users.length).to.above(0);
      expect(users).to.be.ok;
      expect(users).to.be.a("array");
    });

    it("Gives back a user by id", async () => {
      const db = userDB
      let user = await db.findById(validUser.id);
      expect(user).to.be.ok;
      expect(user).to.be.a("object");
      expect(user.id).to.be.equal(validUser.id);
    });

    it("Gives back a user by email", async () => {
      const db = userDB
      let user = await db.findByEmail(validUser.email);

      expect(user).to.be.ok;
      expect(user).to.be.a("object");
      expect(user.id).to.be.equal(validUser.id);
    });

    it("Updates a user",async ()=>{
      const db = userDB
      let user = makeUser(validUser)
      user.changeRoleToReader()
      let res = await db.updateUserById(user)
      expect(res).to.be.a("object")
    })
    it("Should delete a user by id", async () => {
      const db = userDB
     const res = await db.deleteUserByEmail(validUser.email);
     expect(res.changes).to.be.equal(1)
    });


  });

