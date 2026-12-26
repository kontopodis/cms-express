import cors from 'cors'
import express from "express";
import adminRouter from "./api/index.js";
import bodyParser from "body-parser";
import notFound from "./controllers/notFound.js";
import makeCallBack from "./express-callback/index.js";

import {
  getAllArticles,
  findArticleById,
} from "./api/articles/controller/index.js";

import cookieParser from 'cookie-parser';
import pugRouter from './pugRoutes/index.js';
import userCache from "./modules/cache/user-cache.js";
import 'dotenv/config'
import db_init from './setup.js';
import {rateLimitMiddleware} from "api-security-middleware";
import CorsMiddleware from "./middlewares/corsMiddleware.js";
import CookieMiddleWare from "./middlewares/cookie.js";
const app = express();
// Select database, port, and error-log paths from the requested runtime mode.
  
    process.env.NODE_ENV = process.argv[2]
  

  if(process.env.NODE_ENV === "DEVELOPEMENT"){
    process.env.NODE_ACTICE_PORT = process.env.NODE_DEV_PORT
    process.env.ACTIVE_DB = process.env.SQLITE_DEV_DB
    process.env.ERROR_LOG_PATH = "errorLog/dev/"

    //app.use(cors(corsOptions))  

  }
  if(process.env.NODE_ENV === "PRODUCTION"){

    process.env.NODE_ACTICE_PORT = process.env.NODE_PRODUCTION_PORT
    process.env.ACTIVE_DB = process.env.SQLITE_PRODUCTION_DB
    process.env.ERROR_LOG_PATH = "errorLog"
    // Rate limit for every IP, maximum of 1 requests in 5 sec
    // Only enable rate limiting in production to avoid interfering with testing and development.
    app.use(rateLimitMiddleware(1000, 1));
    //app.use(cors(corsOptions))  
   
  }

app.use(CorsMiddleware);

// Initialize the selected SQLite database before accepting requests.
db_init(process.env.ACTIVE_DB)




app.use(cookieParser())
app.use(CookieMiddleWare)
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true })); 

app.use(express.static("server/public"));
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
