import express from "express"
const articleRouter = express.Router();
import makeCallBack from "../../express-callback/index.js"
import jwtMiddleware from "../../middlewares/jwt-middlesware.js"

import {
  createArticle,
  updateArticle,
  deleteArticle,
  getAllArticles,
  findArticleById
} from "./controller/index.js"
 
//Only Admins && Moderators Access
articleRouter.post("/article", jwtMiddleware, makeCallBack(createArticle));
articleRouter.delete("/article", jwtMiddleware, makeCallBack(deleteArticle));
articleRouter.patch("/article", jwtMiddleware, makeCallBack(updateArticle));

//without authentication
articleRouter.get("/articles", makeCallBack(getAllArticles));
articleRouter.get("/article", makeCallBack(findArticleById));
export default articleRouter;
