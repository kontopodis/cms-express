import ErrorLog from "../../../modules/errorLog/errorLog.js";

/**
 * Creates a use case that deletes a task by ID.
 *
 * @param {Object} taskDB - Data-access object used to delete tasks.
 * @param {(id: string) => Promise<{changes: number}>} taskDB.deleteTaskById
 * Deletes a task and reports the number of affected rows.
 * @returns {(id: string) => Promise<boolean>} Deletes a task and reports
 * whether exactly one row was removed.
 */
const makeDeleteTaskById = (taskDB) => {
  /**
   * Deletes the task with the supplied ID.
   *
   * @param {string} id - ID of the task to delete.
   * @returns {Promise<boolean>} True when one row was deleted; false otherwise.
   */
  const deleteTaskById = async (id) => {
    const res = await taskDB.deleteTaskById(id);
    if (res.changes === 1) {
      return true;
    } else {
      // Record an unexpected delete result for diagnosis.
      ErrorLog.newError(res);
      return false;
    }
  };

  return deleteTaskById;

};

export default makeDeleteTaskById;
