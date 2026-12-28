require("dotenv").config();

if (!process.env.SQLITE_TEST_DB) {
  throw new Error("SQLITE_TEST_DB must be configured before running tests");
}

process.env.ACTIVE_DB = process.env.SQLITE_TEST_DB;
process.env.ERROR_LOG_PATH = "errorLog/test/";
process.env.NODE_ENV = "test";
