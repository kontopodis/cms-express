/**
 * Creates a controller that retrieves all tasks.
 *
 * @param {() => Promise<Object[]>} findAll - Task-list use case.
 * @returns {(httpRequest: Object) => Promise<Object>} Task-list handler.
 */
const makeGetAllTasks = (findAll) => {
  return async function getAllTasks() {
    return {
      statusCode: 200,
      body: await findAll(),
    };
  };
};

export default makeGetAllTasks;
