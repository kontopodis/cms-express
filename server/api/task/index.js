import express from "express";
import makeCallBack from "../../express-callback/index.js";
import {
  checkTaskOwner,
  createTask,
  deleteTask,
  deleteTasksByUserId,
  getAllTasks,
  getOverdueTasksByUserId,
  getTaskById,
  getTasksByStatus,
  getTasksByUserId,
  getTasksByUserIdAndStatus,
  updateTask,
  updateTaskPosition,
  updateTaskStatus,
} from "./controller/index.js";

// Adapt task controller handlers to Express and register their HTTP routes.
const taskRouter = express.Router();

taskRouter.post("/task", makeCallBack(createTask));
taskRouter.get("/tasks", makeCallBack(getAllTasks));
taskRouter.get("/task", makeCallBack(getTaskById));
taskRouter.get("/tasks/user", makeCallBack(getTasksByUserId));
taskRouter.get("/tasks/status", makeCallBack(getTasksByStatus));
taskRouter.get("/tasks/user-status", makeCallBack(getTasksByUserIdAndStatus));
taskRouter.get("/tasks/overdue", makeCallBack(getOverdueTasksByUserId));
taskRouter.get("/task/owner", makeCallBack(checkTaskOwner));
taskRouter.patch("/task", makeCallBack(updateTask));
taskRouter.patch("/task/status", makeCallBack(updateTaskStatus));
taskRouter.patch("/task/position", makeCallBack(updateTaskPosition));
taskRouter.delete("/task", makeCallBack(deleteTask));
taskRouter.delete("/tasks/user", makeCallBack(deleteTasksByUserId));

export default taskRouter;