import taskService from "../use-cases/index.js";
import makeCheckTaskOwner from "./checkTaskOwner.js";
import makeCreateTask from "./createTask.js";
import makeDeleteTask from "./deleteTask.js";
import makeDeleteTasksByUserId from "./deleteTasksByUserId.js";
import makeGetAllTasks from "./getAllTasks.js";
import makeGetOverdueTasksByUserId from "./getOverdueTasksByUserId.js";
import makeGetTaskById from "./getTaskById.js";
import makeGetTasksByStatus from "./getTasksByStatus.js";
import makeGetTasksByUserId from "./getTasksByUserId.js";
import makeGetTasksByUserIdAndStatus from "./getTasksByUserIdAndStatus.js";
import makeUpdateTask from "./updateTask.js";
import makeUpdateTaskPosition from "./updateTaskPosition.js";
import makeUpdateTaskStatus from "./updateTaskStatus.js";

// Compose HTTP handlers by injecting the task service operations they delegate to.
const createTask = makeCreateTask(taskService.addTask);
const getAllTasks = makeGetAllTasks(taskService.findAll);
const getTaskById = makeGetTaskById(taskService.findById);
const getTasksByUserId = makeGetTasksByUserId(taskService.findByUserId);
const getTasksByStatus = makeGetTasksByStatus(taskService.findByStatus);
const getTasksByUserIdAndStatus = makeGetTasksByUserIdAndStatus(
  taskService.findByUserIdAndStatus
);
const getOverdueTasksByUserId = makeGetOverdueTasksByUserId(
  taskService.findOverdueByUserId
);
const checkTaskOwner = makeCheckTaskOwner(taskService.isTaskOwner);
const updateTask = makeUpdateTask(taskService.updateTaskById);
const updateTaskStatus = makeUpdateTaskStatus(taskService.updateStatusById);
const updateTaskPosition = makeUpdateTaskPosition(taskService.updatePositionById);
const deleteTask = makeDeleteTask(taskService.deleteTaskById);
const deleteTasksByUserId = makeDeleteTasksByUserId(
  taskService.deleteTasksByUserId
);

const taskController = Object.freeze({
  createTask,
  getAllTasks,
  getTaskById,
  getTasksByUserId,
  getTasksByStatus,
  getTasksByUserIdAndStatus,
  getOverdueTasksByUserId,
  checkTaskOwner,
  updateTask,
  updateTaskStatus,
  updateTaskPosition,
  deleteTask,
  deleteTasksByUserId,
});

export {
  createTask,
  getAllTasks,
  getTaskById,
  getTasksByUserId,
  getTasksByStatus,
  getTasksByUserIdAndStatus,
  getOverdueTasksByUserId,
  checkTaskOwner,
  updateTask,
  updateTaskStatus,
  updateTaskPosition,
  deleteTask,
  deleteTasksByUserId,
};

export default taskController;
