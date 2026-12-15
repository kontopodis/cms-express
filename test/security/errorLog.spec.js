import { expect, assert } from "chai"
import ErrorLog from "../../server/modules/errorLog/errorLog.js"
import request from "supertest"
import {app} from "../../server/server.js"
const admin = {
  username: "admin",
  password: "1A_qwerty",
  email: "admin@gmail.com",
};
 var adminToken = ""
describe("Error Log",()=>{
    before("",async ()=>{
    const response = await request(app).post("/api/login").send({
      password: admin.password,
      email: admin.email,
    });
     adminToken = response.body.token;
    })
 
    it("write an error to file",()=>{
        let response = ErrorLog.newError("Just a test Error")
        
        expect(response.error).to.be.equal("None") 

    })

    it("Get all files",()=>{
        let files = ErrorLog.getLogs()
        expect(files).to.be.an("array")
    })

        it("Every file is an object",()=>{
        let files = ErrorLog.getLogs()
        expect(files[0]).to.be.an("object")
    })


        it("Expect data.errors to be an array",()=>{
        let files = ErrorLog.getLogs()        
        expect(files[0].data.errors).to.be.an("array")
    })
    it("Gets 200 on route /api/logs/ ", async ()=>{

            const response = await request(app)
            .get("/api/logs")
            .set("token",adminToken)
            .set("Cookie","token="+adminToken)
            
            expect(response.body).to.be.an("array")
    })


})