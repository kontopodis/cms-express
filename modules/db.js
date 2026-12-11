import sqlite3 from "sqlite3";
import {open} from "sqlite"

const makeDB = async () => {
    return  await open({
        filename: process.env.ACTIVE_DB,
        driver: sqlite3.Database
      })
    
};

export default makeDB