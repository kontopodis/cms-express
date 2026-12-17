import ErrorLog from "../../../modules/errorLog/errorLog.js";

/**
 * Creates a use case that changes a task's ordering position.
 *
 * @param {Object} taskDB - Task data-access object.
 * @param {(id: string, position: number) => Promise<{changes: number}>}
 * taskDB.updatePositionById - Updates the position and update timestamp.
 * @returns {(id: string, position: number) => Promise<boolean>} Reports whether
 * exactly one task was updated.
 */
const makeUpdatePositionById = (taskDB) => {
  return async function updatePositionById(id, position) {
    const res = await taskDB.updatePositionById(id, position);
    if (res.changes === 1) {
      return true;
    }

    // Record an unexpected update result for diagnosis.
    ErrorLog.newError(res);
    return false;
  };
};

export default makeUpdatePositionById;
