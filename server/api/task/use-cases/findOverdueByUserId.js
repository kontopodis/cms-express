/**
 * Creates a use case that retrieves overdue tasks for a user.
 *
 * @param {Object} taskDB - Task data-access object.
 * @param {(userId: string) => Promise<Object[]>} taskDB.findOverdueByUserId
 * Finds the user's unfinished tasks whose due dates have passed.
 * @returns {(userId: string) => Promise<Object[]>} Retrieves overdue tasks.
 */
const makeFindOverdueTasksByUserId = (taskDB) => {
  return async function findOverdueByUserId(userId) {
    return await taskDB.findOverdueByUserId(userId);
  };
};

export default makeFindOverdueTasksByUserId;
