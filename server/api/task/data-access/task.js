/*
  Table used by this file (SQLite):

  CREATE TABLE IF NOT EXISTS cmsTask (
    id          TEXT PRIMARY KEY,
    userId      TEXT NOT NULL,
    title       TEXT NOT NULL,
    description TEXT,
    status      TEXT NOT NULL DEFAULT 'todo'
                CHECK (status IN ('todo', 'in_progress', 'done')),
    priority    INTEGER CHECK (priority BETWEEN 1 AND 3),
    dueDate     TEXT,
    completedAt TEXT,
    position    INTEGER NOT NULL DEFAULT 0,
    createdOn   TEXT NOT NULL,
    updatedOn   TEXT,
    FOREIGN KEY (userId) REFERENCES cmsUser(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_cmsTask_user_status ON cmsTask (userId, status);
  CREATE INDEX IF NOT EXISTS idx_cmsTask_user_due ON cmsTask (userId, dueDate);

  Dates are stored as ISO 8601 strings (e.g. new Date().toISOString()),
  which sort correctly as text in SQLite.
*/

const taskMakeDB = (makeDB) => {
  const findAll = async () => {
    let db = await makeDB();
    return await db.all("select * from cmsTask order by position, createdOn");
  };

  const findById = async (id) => {
    let db = await makeDB();
    return await db.get("select * from cmsTask where id=?", id);
  };

  const findByUserId = async (userId) => {
    let db = await makeDB();
    return await db.all(
      "select * from cmsTask where userId=? order by position, createdOn",
      userId
    );
  };

  const findByStatus = async (status) => {
    let db = await makeDB();
    return await db.all(
      "select * from cmsTask where status=? order by position, createdOn",
      status
    );
  };

  const findByUserIdAndStatus = async (userId, status) => {
    let db = await makeDB();
    return await db.all(
      "select * from cmsTask where userId=? and status=? order by position, createdOn",
      userId,
      status
    );
  };

  const findOverdueByUserId = async (userId) => {
    let db = await makeDB();
    return await db.all(
      `select * from cmsTask
       where userId=? and status != 'done' and dueDate is not null and dueDate < ?
       order by dueDate`,
      userId,
      new Date().toISOString()
    );
  };

  const isTaskOwner = async (taskId, userId) => {
    let db = await makeDB();
    let task = await db.get("select userId from cmsTask where id=?", taskId);
    return !!task && task.userId === userId;
  };

  const addTask = async (task) => {
    let db = await makeDB();
    let sql = `INSERT INTO cmsTask
      (id,userId,title,description,status,priority,dueDate,completedAt,position,createdOn,updatedOn)
      VALUES(:id,:userId,:title,:description,:status,:priority,:dueDate,:completedAt,:position,:createdOn,:updatedOn)`;
    let obj = {
      ":id": task.getId(),
      ":userId": task.getUserId(),
      ":title": task.getTitle(),
      ":description": task.getDescription(),
      ":status": task.getStatus(),
      ":priority": task.getPriority(),
      ":dueDate": task.getDueDate(),
      ":completedAt": task.getCompletedAt(),
      ":position": task.getPosition(),
      ":createdOn": task.getCreatedOn(),
      ":updatedOn": task.getUpdatedOn(),
    };
    return await db.run(sql, obj);
  };

  const updateTaskById = async (task) => {
    let db = await makeDB();
    let sql = `update cmsTask set
      title= :title, description= :description, status= :status,
      priority= :priority, dueDate= :dueDate, completedAt= :completedAt,
      position= :position, updatedOn= :updatedOn
      where id= :id`;
    let obj = {
      ":id": task.getId(),
      ":title": task.getTitle(),
      ":description": task.getDescription(),
      ":status": task.getStatus(),
      ":priority": task.getPriority(),
      ":dueDate": task.getDueDate(),
      ":completedAt": task.getCompletedAt(),
      ":position": task.getPosition(),
      ":updatedOn": task.getUpdatedOn(),
    };
    return await db.run(sql, obj);
  };

  // Changes only the status and keeps completedAt in sync.
  const updateStatusById = async (id, status) => {
    let db = await makeDB();
    let now = new Date().toISOString();
    let sql = `update cmsTask set status=?, completedAt=?, updatedOn=? where id=?`;
    return await db.run(sql, status, status === "done" ? now : null, now, id);
  };

  const updatePositionById = async (id, position) => {
    let db = await makeDB();
    let sql = "update cmsTask set position=?, updatedOn=? where id=?";
    return await db.run(sql, position, new Date().toISOString(), id);
  };

  const deleteTaskById = async (id) => {
    let db = await makeDB();
    return await db.run("delete from cmsTask where id=?", id);
  };

  const deleteTasksByUserId = async (userId) => {
    let db = await makeDB();
    return await db.run("delete from cmsTask where userId=?", userId);
  };

  return Object.freeze({
    findAll,
    findById,
    findByUserId,
    findByStatus,
    findByUserIdAndStatus,
    findOverdueByUserId,
    isTaskOwner,
    addTask,
    updateTaskById,
    updateStatusById,
    updatePositionById,
    deleteTaskById,
    deleteTasksByUserId,
  });
};

export default taskMakeDB;