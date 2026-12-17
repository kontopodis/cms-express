import { expect } from "chai";
import sqlite3 from "sqlite3";
import { open } from "sqlite";
import modules from "../../server/api/modules/index.js";
import taskService from "../../server/api/task/use-cases/index.js";

const databaseFilename = process.env.ACTIVE_DB;

if (!databaseFilename) {
  throw new Error("SQLITE_TEST_DB must be configured to run task service tests");
}

describe("taskService", () => {
  let db;
  let userId;
  let otherUserId;

  const insertTestUser = async (id) => {
    const now = new Date().toISOString();
    await db.run(
      `INSERT INTO cmsUser
        (id, username, password, email, createdOn, role, lastLogin)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      id,
      `task-test-${id}`,
      "test-password-placeholder",
      `${id}@example.test`,
      now,
      "reader",
      now
    );
  };

  const taskData = (overrides = {}) => ({
    id: modules.createId(),
    userId,
    title: "Task service test",
    description: "Created by the task service test suite",
    status: "todo",
    priority: 2,
    dueDate: null,
    position: 0,
    ...overrides,
  });

  const addTask = async (overrides = {}) => {
    const data = taskData(overrides);
    expect(await taskService.addTask(data)).to.equal(true);
    return data;
  };

  before(async () => {
    db = await open({ filename: databaseFilename, driver: sqlite3.Database });
    const tables = await db.all(
      "SELECT name FROM sqlite_master WHERE type='table'"
    );
    const tableNames = tables.map(({ name }) => name);
    if (!tableNames.includes("cmsUser") || !tableNames.includes("cmsTask")) {
      throw new Error("The test database must be initialized before task service tests");
    }
  });

  beforeEach(async () => {
    userId = modules.createId();
    otherUserId = modules.createId();
    await insertTestUser(userId);
    await insertTestUser(otherUserId);
  });

  afterEach(async () => {
    await db.run("DELETE FROM cmsTask WHERE userId IN (?, ?)", userId, otherUserId);
    await db.run("DELETE FROM cmsUser WHERE id IN (?, ?)", userId, otherUserId);
  });

  after(async () => {
    await db.close();
  });

  it("exposes the complete task service API as a frozen object", () => {
    expect(Object.isFrozen(taskService)).to.equal(true);
    expect(Object.keys(taskService).sort()).to.deep.equal(
      [
        "addTask",
        "deleteTaskById",
        "deleteTasksByUserId",
        "findAll",
        "findById",
        "findByStatus",
        "findByUserId",
        "findByUserIdAndStatus",
        "findOverdueByUserId",
        "isTaskOwner",
        "updatePositionById",
        "updateStatusById",
        "updateTaskById",
      ].sort()
    );
  });

  it("adds a task and makes it available by ID", async () => {
    const task = await addTask();

    const storedTask = await taskService.findById(task.id);
    expect(storedTask.id).to.equal(task.id);
    expect(storedTask.userId).to.equal(userId);
    expect(storedTask.title).to.equal(task.title);
  });

  it("finds all tasks", async () => {
    const first = await addTask();
    const second = await addTask({ userId: otherUserId });

    const tasks = await taskService.findAll();
    expect(tasks.map(({ id }) => id)).to.include(first.id);
    expect(tasks.map(({ id }) => id)).to.include(second.id);
  });

  it("returns undefined when a task ID does not exist", async () => {
    expect(await taskService.findById(modules.createId())).to.equal(undefined);
  });

  it("finds tasks belonging to a user", async () => {
    const owned = await addTask();
    await addTask({ userId: otherUserId });

    const tasks = await taskService.findByUserId(userId);
    expect(tasks.map(({ id }) => id)).to.deep.equal([owned.id]);
  });

  it("finds tasks by status", async () => {
    const done = await addTask({ status: "done" });
    await addTask({ status: "todo" });

    const tasks = await taskService.findByStatus("done");
    expect(tasks.map(({ id }) => id)).to.deep.equal([done.id]);
  });

  it("finds a user's tasks by status", async () => {
    const done = await addTask({ status: "done" });
    await addTask({ status: "todo" });
    await addTask({ userId: otherUserId, status: "done" });

    const tasks = await taskService.findByUserIdAndStatus(userId, "done");
    expect(tasks.map(({ id }) => id)).to.deep.equal([done.id]);
  });

  it("finds overdue unfinished tasks for a user", async () => {
    const overdue = await addTask({ dueDate: "2000-01-01T00:00:00.000Z" });
    await addTask({
      status: "done",
      dueDate: "2000-01-01T00:00:00.000Z",
    });
    await addTask({ dueDate: "2999-01-01T00:00:00.000Z" });

    const tasks = await taskService.findOverdueByUserId(userId);
    expect(tasks.map(({ id }) => id)).to.deep.equal([overdue.id]);
  });

  it("checks whether a user owns a task", async () => {
    const task = await addTask();

    expect(await taskService.isTaskOwner(task.id, userId)).to.equal(true);
    expect(await taskService.isTaskOwner(task.id, otherUserId)).to.equal(false);
    expect(await taskService.isTaskOwner(modules.createId(), userId)).to.equal(false);
  });

  it("updates a task and refreshes its update timestamp", async () => {
    const task = await addTask();
    const updated = taskData({
      ...task,
      title: "Updated task",
      description: "Updated description",
      status: "in_progress",
      priority: 1,
      position: 3,
    });

    expect(await taskService.updateTaskById(updated)).to.equal(true);

    const storedTask = await taskService.findById(task.id);
    expect(storedTask.title).to.equal("Updated task");
    expect(storedTask.description).to.equal("Updated description");
    expect(storedTask.status).to.equal("in_progress");
    expect(storedTask.priority).to.equal(1);
    expect(storedTask.position).to.equal(3);
    expect(storedTask.updatedOn).to.be.a("string");
  });

  it("updates task status and keeps completion time in sync", async () => {
    const task = await addTask();

    expect(await taskService.updateStatusById(task.id, "done")).to.equal(true);
    let storedTask = await taskService.findById(task.id);
    expect(storedTask.status).to.equal("done");
    expect(storedTask.completedAt).to.be.a("string");

    expect(await taskService.updateStatusById(task.id, "in_progress")).to.equal(
      true
    );
    storedTask = await taskService.findById(task.id);
    expect(storedTask.status).to.equal("in_progress");
    expect(storedTask.completedAt).to.equal(null);
  });

  it("updates a task's position", async () => {
    const task = await addTask();

    expect(await taskService.updatePositionById(task.id, 4)).to.equal(true);

    const storedTask = await taskService.findById(task.id);
    expect(storedTask.position).to.equal(4);
    expect(storedTask.updatedOn).to.be.a("string");
  });

  it("deletes a task by ID", async () => {
    const task = await addTask();

    expect(await taskService.deleteTaskById(task.id)).to.equal(true);
    expect(await taskService.findById(task.id)).to.equal(undefined);
  });

  it("deletes all tasks belonging to a user", async () => {
    await addTask();
    await addTask();
    const otherTask = await addTask({ userId: otherUserId });

    expect(await taskService.deleteTasksByUserId(userId)).to.equal(true);
    expect(await taskService.findByUserId(userId)).to.deep.equal([]);
    expect(await taskService.findById(otherTask.id)).to.not.equal(undefined);
  });
});
