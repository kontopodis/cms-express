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
} from "./api/articles/controllers/index.js";

import NodeCache from  "node-cache" 
import cookieParser from 'cookie-parser';
import pugRouter from './pugRoutes/index.js';

const userCache = new NodeCache( { stdTTL: 60*60, checkperiod: 60*60 } );

const app = express();
const corsOptions = {
  origin: "*"
}
app.use(cors(corsOptions))
app.use(cookieParser())
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true })); 

app.use(express.static("public"));
app.use("/api", adminRouter);

app.set("view engine", "pug");
app.set("views", "./server/views");
app.use("/", pugRouter)
// without authentication
app.get("/article", makeCallBack(findArticleById));
app.get("/articles", makeCallBack(getAllArticles));

app.use(makeCallBack(notFound));

export {app , userCache};
