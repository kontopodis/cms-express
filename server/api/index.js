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
} from "./users/controller/index.js"
import articleRouter from "./articles/index.js"
import reportsRouter from "./reports/index.js"
import taskRouter from "./task/index.js"


app.use("/",articleRouter)
app.use("/",reportsRouter)
app.use("/",taskRouter)

// without authentication
app.post("/login", makeCallBack(login));
app.post("/user", makeCallBack(createUser));


//Only Admins access
app.get("/users",jwtMiddleware, makeCallBack(getUsers));
app.delete("/user",jwtMiddleware, makeCallBack(removeUser));
//Only Admins or the owner of that userInstance
app.patch("/user",jwtMiddleware, makeCallBack(updateUser));

export default app
