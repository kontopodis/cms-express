import sqlite3 from "sqlite3"
import userService from "./api/users/use-cases/index.js";


/** Opens the selected database and initializes the schema when it has no tables. */
const db_init = (db) =>{
console.log("Creating Database")
const client = new sqlite3.Database(db, () => {
  
});
checkDBStatus(client);
}

const checkDBStatus = (client) => {
  // An empty database is treated as a fresh install and receives the application schema.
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
  // Create the user, article, and task tables used by the API.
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
    client.run(`CREATE TABLE cmsTask (id TEXT PRIMARY KEY NOT NULL, userId text not null, title text not null, description text, status text not null default 'todo', priority integer check (priority between 1 and 3),dueDate text,completedAt text,position integer not null default 0, createdOn text not null, updatedOn text,FOREIGN KEY (userId) REFERENCES cmsUser(id) ON DELETE CASCADE );`,
    (err) => {
      if (err) {
        throw new Error(err)
      }
    }
  );
}

async function createAdmin() {
  // Seed the initial administrator after creating a fresh database.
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
