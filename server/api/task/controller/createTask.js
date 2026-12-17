import responses from "../../../modules/responses.js";

/**
 * Creates a controller that accepts and persists a task without role checks.
 *
 * @param {(taskData: Object) => Promise<boolean>} addTask - Task creation use case.
 * @returns {(httpRequest: Object) => Promise<Object>} Task creation handler.
 */
const makeCreateTask = (addTask) => {
  return async function createTask(httpRequest) {
    const body = httpRequest.body || {};
    if (!body.userId || !body.title) {
      return responses.badRequest;
    }

    const created = await addTask(body);
    return created ? responses.created : responses.internalError;
  };
};

export default makeCreateTask;
