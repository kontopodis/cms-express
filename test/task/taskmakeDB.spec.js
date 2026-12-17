import { expect } from "chai";
import sqlite3 from "sqlite3";
import { open } from "sqlite";
import taskMakeDB from "../../server/api/task/data-access/task.js";

// Minimal task entity with the getters taskMakeDB expects.
// Swap this for your real entity/factory if you have one.
const makeTask = (overrides = {}) => {
  const t = {
    id: "t1",
    userId: "u1",
    title: "Write tests",
    description: "Cover every function",
    status: "todo",
    priority: 2,
    dueDate: null,
    completedAt: null,
    position: 0,
    createdOn: "2026-12-01T10:00:00.000Z",
    updatedOn: null,
    ...overrides,
  };
  return {
    getId: () => t.id,
    getUserId: () => t.userId,
    getTitle: () => t.title,
    getDescription: () => t.description,
    getStatus: () => t.status,
    getPriority: () => t.priority,
    getDueDate: () => t.dueDate,
    getCompletedAt: () => t.completedAt,
    getPosition: () => t.position,
    getCreatedOn: () => t.createdOn,
    getUpdatedOn: () => t.updatedOn,
  };
};

const SCHEMA = `
  CREATE TABLE cmsUser (
    id TEXT PRIMARY KEY,
    username TEXT,
    password TEXT,
    createdOn TEXT,
    role TEXT,
    email TEXT,
    lastLogin TEXT
  );

  CREATE TABLE cmsTask (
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
`;

// Awaits a promise that is expected to reject and returns the error.
const getError = async (promise) => {
  try {
    await promise;
  } catch (err) {
    return err;
  }
  return null;
};

const daysFromNow = (days) =>
  new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

describe("taskMakeDB", () => {
  let db;
  let taskDB;

  beforeEach(async () => {
    db = await open({ filename: ":memory:", driver: sqlite3.Database });
    await db.exec("PRAGMA foreign_keys = ON;");
    await db.exec(SCHEMA);
    await db.run("INSERT INTO cmsUser (id, username) VALUES ('u1', 'alice')");
    await db.run("INSERT INTO cmsUser (id, username) VALUES ('u2', 'bob')");

    // makeDB returns the same in-memory connection every time
    taskDB = taskMakeDB(async () => db);
  });

  afterEach(async () => {
    await db.close();
  });

  describe("factory", () => {
    it("returns a frozen object", () => {
      expect(Object.isFrozen(taskDB)).to.equal(true);
    });

    it("exposes all expected functions", () => {
      const expected = [
        "findAll",
        "findById",
        "findByUserId",
        "findByStatus",
        "findByUserIdAndStatus",
        "findOverdueByUserId",
        "isTaskOwner",
        "addTask",
        "updateTaskById",
        "updateStatusById",
        "updatePositionById",
        "deleteTaskById",
        "deleteTasksByUserId",
      ];
      for (const name of expected) {
        expect(taskDB[name], name).to.be.a("function");
      }
    });
  });

  describe("addTask", () => {
    it("inserts a task with all fields", async () => {
      const task = makeTask({
        dueDate: "2026-12-31T00:00:00.000Z",
        updatedOn: "2026-12-02T10:00:00.000Z",
      });
      const res = await taskDB.addTask(task);
      expect(res.changes).to.equal(1);

      const row = await db.get("select * from cmsTask where id='t1'");
      expect(row).to.deep.equal({
        id: "t1",
        userId: "u1",
        title: "Write tests",
        description: "Cover every function",
        status: "todo",
        priority: 2,
        dueDate: "2026-12-31T00:00:00.000Z",
        completedAt: null,
        position: 0,
        createdOn: "2026-12-01T10:00:00.000Z",
        updatedOn: "2026-12-02T10:00:00.000Z",
      });
    });

    it("allows null description, priority and dueDate", async () => {
      await taskDB.addTask(
        makeTask({ description: null, priority: null, dueDate: null })
      );
      const row = await db.get("select * from cmsTask where id='t1'");
      expect(row.description).to.equal(null);
      expect(row.priority).to.equal(null);
      expect(row.dueDate).to.equal(null);
    });

    it("rejects a duplicate id", async () => {
      await taskDB.addTask(makeTask());
      const err = await getError(taskDB.addTask(makeTask()));
      expect(err).to.be.an("error");
      expect(err.message).to.match(/UNIQUE|PRIMARY KEY/i);
    });

    it("rejects a missing title", async () => {
      const err = await getError(taskDB.addTask(makeTask({ title: null })));
      expect(err).to.be.an("error");
      expect(err.message).to.match(/NOT NULL/i);
    });

    it("rejects an invalid status", async () => {
      const err = await getError(
        taskDB.addTask(makeTask({ status: "blocked" }))
      );
      expect(err).to.be.an("error");
      expect(err.message).to.match(/CHECK/i);
    });

    it("rejects an out-of-range priority", async () => {
      const err = await getError(taskDB.addTask(makeTask({ priority: 5 })));
      expect(err).to.be.an("error");
      expect(err.message).to.match(/CHECK/i);
    });

    it("rejects a task for a user that does not exist", async () => {
      const err = await getError(
        taskDB.addTask(makeTask({ userId: "ghost" }))
      );
      expect(err).to.be.an("error");
      expect(err.message).to.match(/FOREIGN KEY/i);
    });
  });

  describe("findAll", () => {
    it("returns an empty array when there are no tasks", async () => {
      expect(await taskDB.findAll()).to.deep.equal([]);
    });

    it("returns every task ordered by position, then createdOn", async () => {
      await taskDB.addTask(
        makeTask({ id: "c", position: 2, createdOn: "2026-12-01T00:00:00Z" })
      );
      await taskDB.addTask(
        makeTask({
          id: "b",
          userId: "u2",
          position: 1,
          createdOn: "2026-12-03T00:00:00Z",
        })
      );
      await taskDB.addTask(
        makeTask({ id: "a", position: 1, createdOn: "2026-12-02T00:00:00Z" })
      );

      const tasks = await taskDB.findAll();
      expect(tasks.map((t) => t.id)).to.deep.equal(["a", "b", "c"]);
    });
  });

  describe("findById", () => {
    it("returns the matching task", async () => {
      await taskDB.addTask(makeTask({ id: "t1" }));
      await taskDB.addTask(makeTask({ id: "t2", title: "Other" }));

      const task = await taskDB.findById("t2");
      expect(task.id).to.equal("t2");
      expect(task.title).to.equal("Other");
    });

    it("returns undefined when the task does not exist", async () => {
      expect(await taskDB.findById("nope")).to.equal(undefined);
    });
  });

  describe("findByUserId", () => {
    beforeEach(async () => {
      await taskDB.addTask(makeTask({ id: "a", userId: "u1", position: 2 }));
      await taskDB.addTask(makeTask({ id: "b", userId: "u1", position: 1 }));
      await taskDB.addTask(makeTask({ id: "c", userId: "u2", position: 0 }));
    });

    it("returns only that user's tasks, ordered by position", async () => {
      const tasks = await taskDB.findByUserId("u1");
      expect(tasks.map((t) => t.id)).to.deep.equal(["b", "a"]);
    });

    it("returns an empty array for a user with no tasks", async () => {
      expect(await taskDB.findByUserId("nobody")).to.deep.equal([]);
    });
  });

  describe("findByStatus", () => {
    it("returns only tasks with the given status", async () => {
      await taskDB.addTask(makeTask({ id: "a", status: "todo" }));
      await taskDB.addTask(makeTask({ id: "b", status: "done" }));
      await taskDB.addTask(
        makeTask({ id: "c", userId: "u2", status: "done" })
      );

      const done = await taskDB.findByStatus("done");
      expect(done.map((t) => t.id).sort()).to.deep.equal(["b", "c"]);
      expect(await taskDB.findByStatus("in_progress")).to.deep.equal([]);
    });
  });

  describe("findByUserIdAndStatus", () => {
    it("filters by both user and status", async () => {
      await taskDB.addTask(makeTask({ id: "a", userId: "u1", status: "todo" }));
      await taskDB.addTask(makeTask({ id: "b", userId: "u1", status: "done" }));
      await taskDB.addTask(makeTask({ id: "c", userId: "u2", status: "todo" }));

      const tasks = await taskDB.findByUserIdAndStatus("u1", "todo");
      expect(tasks.map((t) => t.id)).to.deep.equal(["a"]);
    });

    it("returns an empty array when nothing matches", async () => {
      await taskDB.addTask(makeTask({ id: "a", status: "todo" }));
      expect(await taskDB.findByUserIdAndStatus("u1", "done")).to.deep.equal([]);
    });
  });

  describe("findOverdueByUserId", () => {
    it("returns only unfinished tasks with a past due date, soonest first", async () => {
      await taskDB.addTask(
        makeTask({ id: "late-old", dueDate: daysFromNow(-10) })
      );
      await taskDB.addTask(
        makeTask({ id: "late-new", dueDate: daysFromNow(-1), status: "in_progress" })
      );
      await taskDB.addTask(
        makeTask({ id: "future", dueDate: daysFromNow(5) })
      );
      await taskDB.addTask(
        makeTask({ id: "no-due", dueDate: null })
      );
      await taskDB.addTask(
        makeTask({ id: "done-late", dueDate: daysFromNow(-3), status: "done" })
      );
      await taskDB.addTask(
        makeTask({ id: "other-user", userId: "u2", dueDate: daysFromNow(-2) })
      );

      const overdue = await taskDB.findOverdueByUserId("u1");
      expect(overdue.map((t) => t.id)).to.deep.equal(["late-old", "late-new"]);
    });

    it("returns an empty array when nothing is overdue", async () => {
      await taskDB.addTask(makeTask({ dueDate: daysFromNow(2) }));
      expect(await taskDB.findOverdueByUserId("u1")).to.deep.equal([]);
    });
  });

  describe("isTaskOwner", () => {
    beforeEach(async () => {
      await taskDB.addTask(makeTask({ id: "t1", userId: "u1" }));
    });

    it("returns true for the owner", async () => {
      expect(await taskDB.isTaskOwner("t1", "u1")).to.equal(true);
    });

    it("returns false for a different user", async () => {
      expect(await taskDB.isTaskOwner("t1", "u2")).to.equal(false);
    });

    it("returns false when the task does not exist", async () => {
      expect(await taskDB.isTaskOwner("nope", "u1")).to.equal(false);
    });
  });

  describe("updateTaskById", () => {
    it("updates the editable fields", async () => {
      await taskDB.addTask(makeTask());

      const res = await taskDB.updateTaskById(
        makeTask({
          title: "New title",
          description: "New description",
          status: "in_progress",
          priority: 3,
          dueDate: "2027-01-01T00:00:00.000Z",
          completedAt: null,
          position: 7,
          updatedOn: "2026-12-10T12:00:00.000Z",
        })
      );
      expect(res.changes).to.equal(1);

      const row = await taskDB.findById("t1");
      expect(row.title).to.equal("New title");
      expect(row.description).to.equal("New description");
      expect(row.status).to.equal("in_progress");
      expect(row.priority).to.equal(3);
      expect(row.dueDate).to.equal("2027-01-01T00:00:00.000Z");
      expect(row.position).to.equal(7);
      expect(row.updatedOn).to.equal("2026-12-10T12:00:00.000Z");
    });

    it("does not change userId or createdOn", async () => {
      await taskDB.addTask(makeTask());
      await taskDB.updateTaskById(
        makeTask({ userId: "u2", createdOn: "2000-01-01T00:00:00.000Z" })
      );

      const row = await taskDB.findById("t1");
      expect(row.userId).to.equal("u1");
      expect(row.createdOn).to.equal("2026-12-01T10:00:00.000Z");
    });

    it("only touches the targeted task", async () => {
      await taskDB.addTask(makeTask({ id: "t1" }));
      await taskDB.addTask(makeTask({ id: "t2", title: "Untouched" }));

      await taskDB.updateTaskById(makeTask({ id: "t1", title: "Changed" }));

      expect((await taskDB.findById("t2")).title).to.equal("Untouched");
    });

    it("changes nothing when the task does not exist", async () => {
      const res = await taskDB.updateTaskById(makeTask({ id: "nope" }));
      expect(res.changes).to.equal(0);
    });

    it("rejects an invalid status", async () => {
      await taskDB.addTask(makeTask());
      const err = await getError(
        taskDB.updateTaskById(makeTask({ status: "blocked" }))
      );
      expect(err).to.be.an("error");
      expect(err.message).to.match(/CHECK/i);
    });
  });

  describe("updateStatusById", () => {
    beforeEach(async () => {
      await taskDB.addTask(makeTask({ id: "t1" }));
    });

    it("sets completedAt and updatedOn when marking done", async () => {
      const before = Date.now();
      const res = await taskDB.updateStatusById("t1", "done");
      const after = Date.now();
      expect(res.changes).to.equal(1);

      const row = await taskDB.findById("t1");
      expect(row.status).to.equal("done");

      const completed = new Date(row.completedAt).getTime();
      expect(completed).to.be.within(before, after);
      expect(row.updatedOn).to.equal(row.completedAt);
    });

    it("clears completedAt when moving away from done", async () => {
      await taskDB.updateStatusById("t1", "done");
      await taskDB.updateStatusById("t1", "todo");

      const row = await taskDB.findById("t1");
      expect(row.status).to.equal("todo");
      expect(row.completedAt).to.equal(null);
      expect(row.updatedOn).to.be.a("string");
    });

    it("leaves completedAt null for in_progress", async () => {
      await taskDB.updateStatusById("t1", "in_progress");
      const row = await taskDB.findById("t1");
      expect(row.status).to.equal("in_progress");
      expect(row.completedAt).to.equal(null);
    });

    it("changes nothing when the task does not exist", async () => {
      const res = await taskDB.updateStatusById("nope", "done");
      expect(res.changes).to.equal(0);
    });

    it("rejects an invalid status", async () => {
      const err = await getError(taskDB.updateStatusById("t1", "blocked"));
      expect(err).to.be.an("error");
      expect(err.message).to.match(/CHECK/i);
    });
  });

  describe("updatePositionById", () => {
    it("updates the position and updatedOn", async () => {
      await taskDB.addTask(makeTask({ id: "t1", position: 0 }));

      const res = await taskDB.updatePositionById("t1", 5);
      expect(res.changes).to.equal(1);

      const row = await taskDB.findById("t1");
      expect(row.position).to.equal(5);
      expect(row.updatedOn).to.be.a("string");
    });

    it("changes nothing when the task does not exist", async () => {
      const res = await taskDB.updatePositionById("nope", 5);
      expect(res.changes).to.equal(0);
    });
  });

  describe("deleteTaskById", () => {
    it("deletes only the targeted task", async () => {
      await taskDB.addTask(makeTask({ id: "t1" }));
      await taskDB.addTask(makeTask({ id: "t2" }));

      const res = await taskDB.deleteTaskById("t1");
      expect(res.changes).to.equal(1);

      expect(await taskDB.findById("t1")).to.equal(undefined);
      expect(await taskDB.findById("t2")).to.not.equal(undefined);
    });

    it("changes nothing when the task does not exist", async () => {
      const res = await taskDB.deleteTaskById("nope");
      expect(res.changes).to.equal(0);
    });
  });

  describe("deleteTasksByUserId", () => {
    it("deletes all of one user's tasks and leaves others alone", async () => {
      await taskDB.addTask(makeTask({ id: "a", userId: "u1" }));
      await taskDB.addTask(makeTask({ id: "b", userId: "u1" }));
      await taskDB.addTask(makeTask({ id: "c", userId: "u2" }));

      const res = await taskDB.deleteTasksByUserId("u1");
      expect(res.changes).to.equal(2);

      expect(await taskDB.findByUserId("u1")).to.deep.equal([]);
      expect((await taskDB.findByUserId("u2")).length).to.equal(1);
    });

    it("changes nothing for a user with no tasks", async () => {
      const res = await taskDB.deleteTasksByUserId("nobody");
      expect(res.changes).to.equal(0);
    });
  });

  describe("cascade delete", () => {
    it("removes a user's tasks when the user is deleted", async () => {
      await taskDB.addTask(makeTask({ id: "a", userId: "u1" }));
      await taskDB.addTask(makeTask({ id: "b", userId: "u2" }));

      await db.run("delete from cmsUser where id='u1'");

      const remaining = await taskDB.findAll();
      expect(remaining.map((t) => t.id)).to.deep.equal(["b"]);
    });
  });
});