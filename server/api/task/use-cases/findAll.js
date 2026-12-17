/**
 * Creates a use case that retrieves all tasks.
 *
 * @param {Object} taskDB - Task data-access object.
 * @param {() => Promise<Object[]>} taskDB.findAll - Returns all stored tasks.
 * @returns {() => Promise<Object[]>} Retrieves all tasks.
 */
const makeFindAllTasks = (taskDB) => {
  return async function findAll() {
    return await taskDB.findAll();
  };
};

export default makeFindAllTasks;
