import express from "express"
const app = express.Router();
import makeCallBack from "../../express-callback/index.js"
import jwtMiddleware from "../../middlewares/jwt-middlesware.js"
import reportController from "./controllers/index.js";

// Only Admins have access
app.get("/cache",jwtMiddleware,makeCallBack(reportController.getCacheReport))
app.get("/logs",jwtMiddleware,makeCallBack(reportController.getLogReport))

export default app