/**
 * Creates a use case that retrieves a user's tasks with a given status.
 *
 * @param {Object} taskDB - Task data-access object.
 * @param {(userId: string, status: string) => Promise<Object[]>}
 * taskDB.findByUserIdAndStatus - Finds a user's tasks matching the status.
 * @returns {(userId: string, status: string) => Promise<Object[]>}
 * Retrieves the matching tasks.
 */
const makeFindTasksByUserIdAndStatus = (taskDB) => {
  return async function findByUserIdAndStatus(userId, status) {
    return await taskDB.findByUserIdAndStatus(userId, status);
  };
};

export default makeFindTasksByUserIdAndStatus;
