import responses from "../../../modules/responses.js";

/**
 * Creates a controller that updates a task's status.
 *
 * @param {(id: string, status: string) => Promise<boolean>} updateStatusById
 * Task status update use case.
 * @returns {(httpRequest: Object) => Promise<Object>} Task status update handler.
 */
const makeUpdateTaskStatus = (updateStatusById) => {
  return async function updateTaskStatus(httpRequest) {
    const body = httpRequest.body || {};
    if (!body.id || !body.status) {
      return responses.badRequest;
    }

    const updated = await updateStatusById(body.id, body.status);
    return updated ? responses.ok : responses.internalError;
  };
};

export default makeUpdateTaskStatus;
