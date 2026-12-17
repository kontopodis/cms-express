import cors from 'cors'
import express from "express";
import adminRouter from "./api/index.js";
import bodyParser from "body-parser";
import notFound from "./controllers/notFound.js";
import makeCallBack from "./express-callback/index.js";
import esHTML from "./modules/escapeHTML.js";
import {
  getAllArticles,
  findArticleById,
} from "./api/articles/controller/index.js";

import cookieParser from 'cookie-parser';
import pugRouter from './pugRoutes/index.js';
import userCache from "./modules/cache/user-cache.js";

const app = express();
// Configure cross-origin access, cookies, and body parsing before mounting routes.
const corsOptions = {
  origin: "*"
}
app.use(cors(corsOptions))
app.use(cookieParser())
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true })); 

app.use(express.static("public"));
// Mount JSON APIs separately from the server-rendered Pug pages.
app.use("/api", adminRouter);

app.set("view engine", "pug");
app.set("views", "./server/views");
app.use("/", pugRouter)
// without authentication
app.get("/article", makeCallBack(findArticleById));
app.get("/articles", makeCallBack(getAllArticles));

app.use(makeCallBack(notFound));

export {app , userCache};
