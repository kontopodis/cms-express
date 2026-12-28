import { expect } from "chai";
import request from "supertest";
import sqlite3 from "sqlite3";
import { open } from "sqlite";
import modules from "../../server/api/modules/index.js";
import { app } from "../../server/server.js";
import {
  createAuthenticatedTestUser,
  deleteAuthenticatedTestUsers,
} from "../helpers/auth-fixtures.js";

describe("taskRouter", () => {
  let db;
  let user;
  let otherUser;
  let userId;
  let otherUserId;

  const authenticatedRequest = (method, path, account = user) =>
    request(app)[method](path).set("Cookie", `token=${account.token}`);

  const taskData = (overrides = {}) => ({
    id: modules.createId(),
    userId,
    title: `Task router test ${modules.createId()}`,
    description: "Created by the task router test suite",
    status: "todo",
    priority: 2,
    dueDate: null,
    position: 0,
    ...overrides,
  });

  const createTask = async (overrides = {}) => {
    const task = taskData(overrides);
    const account = task.userId === otherUserId ? otherUser : user;
    const response = await authenticatedRequest("post", "/api/task", account)
      .send(task);
    expect(response.status).to.equal(201);

    const tasksResponse = await authenticatedRequest(
      "get",
      "/api/tasks/user",
      account
    ).query({ userId: account.id });
    expect(tasksResponse.status).to.equal(200);
    const createdTask = tasksResponse.body.find(
      ({ title }) => title === task.title
    );
    expect(createdTask, `Expected task "${task.title}" to be persisted`).to.exist;
    return createdTask;
  };

  const getTask = async (id) =>
    authenticatedRequest("get", "/api/task").query({ id });

  before(async () => {
    db = await open({
      filename: process.env.ACTIVE_DB,
      driver: sqlite3.Database,
    });
    user = await createAuthenticatedTestUser();
    otherUser = await createAuthenticatedTestUser();
    userId = user.id;
    otherUserId = otherUser.id;
  });

  afterEach(async () => {
    await db.run("DELETE FROM cmsTask WHERE userId IN (?, ?)", userId, otherUserId);
  });

  after(async () => {
    await deleteAuthenticatedTestUsers(user, otherUser);
    await db.close();
  });

  it("creates a task with an authenticated session", async () => {
    const task = await createTask();
    const storedTask = await getTask(task.id);
    expect(storedTask.status).to.equal(200);
    expect(storedTask.body.id).to.equal(task.id);
    expect(storedTask.body.userId).to.equal(userId);
  });

  it("gets all tasks", async () => {
    const task = await createTask();

    const response = await authenticatedRequest("get", "/api/tasks");

    expect(response.status).to.equal(200);
    expect(response.body.map(({ id }) => id)).to.include(task.id);
  });

  it("gets a task by ID", async () => {
    const task = await createTask();

    const response = await getTask(task.id);

    expect(response.status).to.equal(200);
    expect(response.body.id).to.equal(task.id);
  });

  it("gets tasks for a user", async () => {
    const ownedTask = await createTask();
    await createTask({ userId: otherUserId });

    const response = await authenticatedRequest("get", "/api/tasks/user")
      .query({ userId });

    expect(response.status).to.equal(200);
    expect(response.body.map(({ id }) => id)).to.deep.equal([ownedTask.id]);
  });

  it("gets tasks by status", async () => {
    const doneTask = await createTask({ status: "done" });
    const todoTask = await createTask({ status: "todo" });

    const response = await authenticatedRequest("get", "/api/tasks/status")
      .query({ status: "done" });

    expect(response.status).to.equal(200);
    const taskIds = response.body.map(({ id }) => id);
    expect(taskIds).to.include(doneTask.id);
    expect(taskIds).not.to.include(todoTask.id);
  });

  it("gets a user's tasks by status", async () => {
    const doneTask = await createTask({ status: "done" });
    const todoTask = await createTask({ status: "todo" });
    const otherDoneTask = await createTask({
      userId: otherUserId,
      status: "done",
    });

    const response = await authenticatedRequest("get", "/api/tasks/user-status")
      .query({ userId, status: "done" });

    expect(response.status).to.equal(200);
    const taskIds = response.body.map(({ id }) => id);
    expect(taskIds).to.include(doneTask.id);
    expect(taskIds).not.to.include(todoTask.id);
    expect(taskIds).not.to.include(otherDoneTask.id);
  });

  it("gets a user's overdue unfinished tasks", async () => {
    const overdueTask = await createTask({
      dueDate: "2000-01-01T00:00:00.000Z",
    });
    const completedTask = await createTask({
      status: "done",
      dueDate: "2000-01-01T00:00:00.000Z",
    });
    const futureTask = await createTask({
      dueDate: "2999-01-01T00:00:00.000Z",
    });

    const response = await authenticatedRequest("get", "/api/tasks/overdue")
      .query({ userId });

    expect(response.status).to.equal(200);
    const taskIds = response.body.map(({ id }) => id);
    expect(taskIds).to.include(overdueTask.id);
    expect(taskIds).not.to.include(completedTask.id);
    expect(taskIds).not.to.include(futureTask.id);
  });

  it("checks task ownership", async () => {
    const task = await createTask();

    const ownerResponse = await authenticatedRequest("get", "/api/task/owner")
      .query({ taskId: task.id, userId });
    const otherResponse = await authenticatedRequest("get", "/api/task/owner")
      .query({ taskId: task.id, userId: otherUserId });

    expect(ownerResponse.status).to.equal(200);
    expect(ownerResponse.body).to.equal(true);
    expect(otherResponse.status).to.equal(200);
    expect(otherResponse.body).to.equal(false);
  });

  it("updates a task", async () => {
    const task = await createTask();
    const updatedTask = {
      ...task,
      title: "Updated task",
      description: "Updated description",
      status: "in_progress",
      priority: 1,
      position: 3,
    };

    const response = await authenticatedRequest("patch", "/api/task")
      .send(updatedTask);

    expect(response.status).to.equal(200);
    const storedTask = await getTask(task.id);
    expect(storedTask.body.title).to.equal("Updated task");
    expect(storedTask.body.status).to.equal("in_progress");
    expect(storedTask.body.position).to.equal(3);
    expect(storedTask.body.updatedOn).to.be.a("string");
  });

  it("updates a task's status", async () => {
    const task = await createTask();

    const response = await authenticatedRequest("patch", "/api/task/status")
      .send({ id: task.id, status: "done" });

    expect(response.status).to.equal(200);
    const storedTask = await getTask(task.id);
    expect(storedTask.body.status).to.equal("done");
    expect(storedTask.body.completedAt).to.be.a("string");
  });

  it("updates a task's position", async () => {
    const task = await createTask();

    const response = await authenticatedRequest("patch", "/api/task/position")
      .send({ id: task.id, position: 5 });

    expect(response.status).to.equal(200);
    const storedTask = await getTask(task.id);
    expect(storedTask.body.position).to.equal(5);
  });

  it("deletes a task by ID", async () => {
    const task = await createTask();

    const response = await authenticatedRequest("delete", "/api/task")
      .send({ id: task.id });

    expect(response.status).to.equal(200);
    expect((await getTask(task.id)).status).to.equal(400);
  });

  it("deletes all tasks for a user without deleting other users' tasks", async () => {
    await createTask();
    await createTask();
    const otherTask = await createTask({ userId: otherUserId });

    const response = await authenticatedRequest("delete", "/api/tasks/user")
      .send({ userId });
    expect(response.status).to.equal(200);
    const ownedTasks = await authenticatedRequest("get", "/api/tasks/user")
      .query({ userId });
    const otherTaskResponse = await getTask(otherTask.id);

    expect(ownedTasks.status).to.equal(200);
    expect(ownedTasks.body).to.deep.equal([]);
    expect(otherTaskResponse.status).to.equal(200);
  });
});
