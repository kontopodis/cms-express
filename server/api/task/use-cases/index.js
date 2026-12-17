import taskDB from "../data-access/index.js";
import makeAddTask from "./addTask.js";
import makeDeleteTaskById from "./deleteTaskById.js";
import makeDeleteTasksByUserId from "./deleteTasksByUserId.js";
import makeEditTaskById from "./editTaskById.js";
import makeFindAllTasks from "./findAll.js";
import makeFindTaskById from "./findById.js";
import makeFindTasksByStatus from "./findByStatus.js";
import makeFindTasksByUserId from "./findByUserId.js";
import makeFindTasksByUserIdAndStatus from "./findByUserIdAndStatus.js";
import makeFindOverdueTasksByUserId from "./findOverdueByUserId.js";
import makeIsTaskOwner from "./isTaskOwner.js";
import makeUpdatePositionById from "./updatePositionById.js";
import makeUpdateStatusById from "./updateStatusById.js";

// Bind each task use case to the shared task database adapter.
const addTask = makeAddTask(taskDB);
const findAll = makeFindAllTasks(taskDB);
const findById = makeFindTaskById(taskDB);
const findByUserId = makeFindTasksByUserId(taskDB);
const findByStatus = makeFindTasksByStatus(taskDB);
const findByUserIdAndStatus = makeFindTasksByUserIdAndStatus(taskDB);
const findOverdueByUserId = makeFindOverdueTasksByUserId(taskDB);
const isTaskOwner = makeIsTaskOwner(taskDB);
const updateTaskById = makeEditTaskById(taskDB);
const updateStatusById = makeUpdateStatusById(taskDB);
const updatePositionById = makeUpdatePositionById(taskDB);
const deleteTaskById = makeDeleteTaskById(taskDB);
const deleteTasksByUserId = makeDeleteTasksByUserId(taskDB);

const taskService = Object.freeze({
  addTask,
  findAll,
  findById,
  findByUserId,
  findByStatus,
  findByUserIdAndStatus,
  findOverdueByUserId,
  isTaskOwner,
  updateTaskById,
  updateStatusById,
  updatePositionById,
  deleteTaskById,
  deleteTasksByUserId,
});

export {
  addTask,
  findAll,
  findById,
  findByUserId,
  findByStatus,
  findByUserIdAndStatus,
  findOverdueByUserId,
  isTaskOwner,
  updateTaskById,
  updateStatusById,
  updatePositionById,
  deleteTaskById,
  deleteTasksByUserId,
};

export default taskService;
