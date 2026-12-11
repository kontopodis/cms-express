import sqlite3 from "sqlite3"
import userService from "./admin/users/use-cases/index.js";


const db_init = (db) =>{
console.log("Creating Database")
const client = new sqlite3.Database(db, () => {
  
});
checkDBStatus(client);
}

const checkDBStatus = (client) => {
  //if true db exists, else needs to install tables
  client.all(
    `select * from sqlite_master where type='table'`,
    [],
    (err, rows) => {

      if (err) {
        throw new Error(err)
      } else {
        if (rows.length == 0) {
          createTables(client).then(() => {
            createAdmin()
            console.log("Table Created")
          })

        }
      }
    }
  );
};
async function createTables(client) {
  console.log("creating table");
  client.run(`CREATE TABLE cmsUser (id TEXT PRIMARY KEY NOT NULL, username text not null, password text not null, email text not null, createdOn text not null, role text not null, lastLogin text not null);`,
    (err) => {
      if (err) {
        throw new Error(err)
      }
    }
  );
  client.run(`CREATE TABLE cmsArticle (id TEXT PRIMARY KEY NOT NULL, authorId text not null, title text not null, content text not null, imageUrl text not null, createdOn text not null, lastEditedOn text not null);`,
    (err) => {
      if (err) {
        throw new Error(err)
      }
    }
  );
}

async function createAdmin() {
  const user = {
    username: "admin",
    password: "1A_qwerty",
    email: "admin@gmail.com"
  }
  userService.addUser(user).then(res => {
    console.log(res)
    const setting = {

      case: "toAdmin",
      email: user.email,
    };
    userService.updateUser(setting).then((res) => {
      console.log(res)
    })
  })
    .catch(err => {
      console.log("Error: ", err)
    })




}

export default db_init
