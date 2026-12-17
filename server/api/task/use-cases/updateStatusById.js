import ErrorLog from "../../../modules/errorLog/errorLog.js";

/**
 * Creates a use case that changes a task's status.
 *
 * @param {Object} taskDB - Task data-access object.
 * @param {(id: string, status: string) => Promise<{changes: number}>}
 * taskDB.updateStatusById - Updates status and completion timestamps.
 * @returns {(id: string, status: string) => Promise<boolean>} Reports whether
 * exactly one task was updated.
 */
const makeUpdateStatusById = (taskDB) => {
  return async function updateStatusById(id, status) {
    const res = await taskDB.updateStatusById(id, status);
    if (res.changes === 1) {
      return true;
    }

    // Record an unexpected update result for diagnosis.
    ErrorLog.newError(res);
    return false;
  };
};

export default makeUpdateStatusById;
