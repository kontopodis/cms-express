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


// Mount feature routers before the authentication-specific user endpoints.
app.use("/",articleRouter)
app.use("/",reportsRouter)
app.use("/",taskRouter)

// Login and registration are available without the protected-route middleware.
app.post("/login", makeCallBack(login));
app.post("/user", makeCallBack(createUser));


// User listing and deletion require authentication; controller logic enforces permissions.
app.get("/users",jwtMiddleware, makeCallBack(getUsers));
app.delete("/user",jwtMiddleware, makeCallBack(removeUser));
// The update controller applies the admin-or-owner authorization rule.
app.patch("/user",jwtMiddleware, makeCallBack(updateUser));

export default app
