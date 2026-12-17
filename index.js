import {app} from './server/server.js'
import 'dotenv/config'
import db_init from './server/setup.js';
import {
    ipFilterMiddleware,
    rateLimitMiddleware,
  } from "api-security-middleware";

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
  }

app.use(ipFilterMiddleware);
// Initialize the selected SQLite database before accepting requests.
db_init(process.env.ACTIVE_DB)

const port  = process.env.NODE_ACTICE_PORT
// Rate limit for every IP, maximum of 1 requests in 5 sec
app.use(rateLimitMiddleware(1000, 1));

// You may delete the next line
// Start the HTTP server using the port selected above.
app.listen(port, function () {
    console.log(`Running on http://localhost:${port}/`)
});

//create your app.listen() in a file higher in folder
//and use:
// export default app


