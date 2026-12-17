/**
 * Creates a use case that retrieves tasks belonging to a user.
 *
 * @param {Object} taskDB - Task data-access object.
 * @param {(userId: string) => Promise<Object[]>} taskDB.findByUserId
 * Finds tasks owned by the supplied user.
 * @returns {(userId: string) => Promise<Object[]>} Retrieves that user's tasks.
 */
const makeFindTasksByUserId = (taskDB) => {
  return async function findByUserId(userId) {
    return await taskDB.findByUserId(userId);
  };
};

export default makeFindTasksByUserId;
