import express from "express"
const app = express.Router()

import makeCallBack from "../express-callback/index.js"
import jwtMiddleware from "../middlewares/jwt-middlesware.js"
import login from "./login.js"
import {
  createUser,
  getUsers,
  removeUser,
  updateUser,
} from "./users/controllers/index.js"
import articlesRouter from "./articles/index.js"
import reportsRouter from "./reports/index.js"


app.use("/",articlesRouter)
app.use("/",reportsRouter)

// without authentication
app.post("/login", makeCallBack(login));
app.post("/user", makeCallBack(createUser));
app.post("/check",async (req,res)=>{
  const response = await login(req)  
  if(response.statusCode === 200){
    res.cookie("token",response.body.token)
    res.redirect("/")
  }else{
    res.send(response)
  }
})

//Only Admins access
app.get("/users",jwtMiddleware, makeCallBack(getUsers));
app.delete("/user",jwtMiddleware, makeCallBack(removeUser));
//Only Admins or the owner of that userInstance
app.patch("/user",jwtMiddleware, makeCallBack(updateUser));

export default app
