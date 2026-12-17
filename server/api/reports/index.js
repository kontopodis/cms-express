import express from "express"
const app = express.Router();
import makeCallBack from "../../express-callback/index.js"
import jwtMiddleware from "../../middlewares/jwt-middlesware.js"
import reportController from "./controllers/index.js";

// Require an authenticated session; the controllers further restrict reports to admins.
app.get("/cache",jwtMiddleware,makeCallBack(reportController.getCacheReport))
app.get("/logs",jwtMiddleware,makeCallBack(reportController.getLogReport))

export default app