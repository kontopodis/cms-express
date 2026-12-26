import responses from "../../../modules/responses.js";

/**
 * Creates a controller that updates a task without role checks.
 *
 * @param {(taskData: Object) => Promise<boolean>} updateTaskById
 * Task update use case.
 * @returns {(httpRequest: Object) => Promise<Object>} Task update handler.
 */
const makeUpdateTask = (updateTaskById) => {
  return async function updateTask(httpRequest) {
    
    const body = httpRequest.body || {};
    console.log(body)
    if (!body.id || !body.userId || !body.title) {
      return responses.badRequest;
    }

    const updated = await updateTaskById(body);
    return updated ? responses.ok : responses.internalError;
  };
};

export default makeUpdateTask;
