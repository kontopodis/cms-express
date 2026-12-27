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
import probe from 'pmx/probe'
const app = express();
// Select database, port, and error-log paths from the requested runtime mode.
  
    process.env.NODE_ENV = process.argv[2]
    

probe.metric({
  name    : 'NODE_ENV',
  value   : function() {
    return process.env.NODE_ENV
  }
})
  

  if(process.env.NODE_ENV === "DEVELOPEMENT"){
    process.env.NODE_ACTICE_PORT = process.env.NODE_DEV_PORT
    process.env.ACTIVE_DB = process.env.SQLITE_DEV_DB
    process.env.ERROR_LOG_PATH = "errorLog/dev/"
    process.env.URL = "http://localhost:3000/"
    //app.use(cors(corsOptions))  

  }
  if(process.env.NODE_ENV === "PRODUCTION"){

    process.env.NODE_ACTICE_PORT = process.env.NODE_PRODUCTION_PORT
    process.env.ACTIVE_DB = process.env.SQLITE_PRODUCTION_DB
    process.env.ERROR_LOG_PATH = "errorLog"
    process.env.URL = "http://localhost:8080/"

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
  if(process.env.NODE_ENV === "DEVELOPEMENT"){
    // Only enable rate limiting in production to avoid interfering with testing and development.
app.use("/api" ,adminRouter);
  }
  if(process.env.NODE_ENV === "PRODUCTION"){
    // Only enable rate limiting in production to avoid interfering with testing and development.

    app.use("/api", rateLimitMiddleware(1000, 10) ,adminRouter);
    console.log("Rate limit applied")
  }


app.set("view engine", "pug");
app.set("views", "./server/views");
app.use("/",rateLimitMiddleware(1000,10), pugRouter)
// without authentication
app.get("/article", makeCallBack(findArticleById));
app.get("/articles", makeCallBack(getAllArticles));

app.use(makeCallBack(notFound));

export {app , userCache};
