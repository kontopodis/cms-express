import ErrorLog from "../../../modules/errorLog/errorLog.js";
import makeTask from "../task/index.js";

/**
 * Creates a use case that validates and persists task changes.
 *
 * @param {Object} taskDB - Data-access object used to update task entities.
 * @param {(task: Object) => Promise<{changes: number}>} taskDB.updateTaskById
 * Updates a task and reports the number of affected rows.
 * @returns {(taskData: Object) => Promise<boolean>} Updates a task and reports
 * whether exactly one row was changed.
 */
const makeEditTaskById = (taskDB) => {
  /**
   * Builds a task entity, refreshes its update timestamp, and persists it.
   *
   * @param {Object} taskData - Updated task fields, including its existing ID.
   * @returns {Promise<boolean>} True when one row was updated; false otherwise.
   */
  const editTaskById = async (taskData) => {
    const task = makeTask(taskData);
    task.setUpdatedOn();

    const res = await taskDB.updateTaskById(task);
    if (res.changes === 1) {
      return true;
    } else {
      // Record an unexpected update result for diagnosis.
      ErrorLog.newError(res);
      return false;
    }
  };

  return editTaskById;
};

export default makeEditTaskById;
