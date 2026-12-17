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
import 'dotenv/config'
import db_init from './setup.js';
import {
    ipFilterMiddleware,
    rateLimitMiddleware,
  } from "api-security-middleware";

const app = express();
// Configure cross-origin access, cookies, and body parsing before mounting routes.
const corsOptions = {
  origin: "*"
} 


// Select database, port, and error-log paths from the requested runtime mode.
  process.argv.forEach((arg)=>{
    process.env.NODE_ENV = arg
  })

  if(process.env.NODE_ENV === "DEVELOPEMENT"){
    process.env.NODE_ACTICE_PORT = process.env.NODE_DEV_PORT
    process.env.ACTIVE_DB = process.env.SQLITE_DEV_DB
    process.env.ERROR_LOG_PATH = "errorLog/dev/"
  }
  if(process.env.NODE_ENV === "PRODUCTION"){
    process.env.NODE_ACTICE_PORT = process.env.NODE_PRODUCTION_PORT
    process.env.ACTIVE_DB = process.env.SQLITE_PRODUCTION_DB
    process.env.ERROR_LOG_PATH = "errorLog"
    // Rate limit for every IP, maximum of 1 requests in 5 sec
    // Only enable rate limiting in production to avoid interfering with testing and development.
    app.use(rateLimitMiddleware(1000, 1));
    
  }


// Initialize the selected SQLite database before accepting requests.
db_init(process.env.ACTIVE_DB)

const port  = process.env.NODE_ACTICE_PORT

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
