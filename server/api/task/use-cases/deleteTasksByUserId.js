import ErrorLog from "../../../modules/errorLog/errorLog.js";

/**
 * Creates a use case that deletes all tasks owned by a user.
 *
 * @param {Object} taskDB - Task data-access object.
 * @param {(userId: string) => Promise<{changes: number}>} taskDB.deleteTasksByUserId
 * Deletes the user's tasks and reports the number of affected rows.
 * @returns {(userId: string) => Promise<boolean>} Reports whether any tasks
 * were deleted.
 */
const makeDeleteTasksByUserId = (taskDB) => {
  return async function deleteTasksByUserId(userId) {
    const res = await taskDB.deleteTasksByUserId(userId);
    if (res.changes > 0) {
      return true;
    }

    // Record an unexpected delete result for diagnosis.
    ErrorLog.newError(res);
    return false;
  };
};

export default makeDeleteTasksByUserId;
