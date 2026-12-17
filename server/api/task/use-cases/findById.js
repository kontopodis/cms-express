/**
 * Creates a use case that retrieves a task by ID.
 *
 * @param {Object} taskDB - Task data-access object.
 * @param {(id: string) => Promise<Object|undefined>} taskDB.findById
 * Finds a task by its ID.
 * @returns {(id: string) => Promise<Object|undefined>} Retrieves the matching task.
 */
const makeFindTaskById = (taskDB) => {
  return async function findById(id) {
    return await taskDB.findById(id);
  };
};

export default makeFindTaskById;
