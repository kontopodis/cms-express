/**
 * Creates a use case that retrieves tasks with a given status.
 *
 * @param {Object} taskDB - Task data-access object.
 * @param {(status: string) => Promise<Object[]>} taskDB.findByStatus
 * Finds tasks matching the supplied status.
 * @returns {(status: string) => Promise<Object[]>} Retrieves matching tasks.
 */
const makeFindTasksByStatus = (taskDB) => {
  return async function findByStatus(status) {
    return await taskDB.findByStatus(status);
  };
};

export default makeFindTasksByStatus;
