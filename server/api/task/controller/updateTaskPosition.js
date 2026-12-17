import responses from "../../../modules/responses.js";

/**
 * Creates a controller that updates a task's ordering position.
 *
 * @param {(id: string, position: number) => Promise<boolean>} updatePositionById
 * Task position update use case.
 * @returns {(httpRequest: Object) => Promise<Object>} Task position update handler.
 */
const makeUpdateTaskPosition = (updatePositionById) => {
  return async function updateTaskPosition(httpRequest) {
    const body = httpRequest.body || {};
    if (!body.id || body.position === undefined || body.position === null) {
      return responses.badRequest;
    }

    const updated = await updatePositionById(body.id, body.position);
    return updated ? responses.ok : responses.internalError;
  };
};

export default makeUpdateTaskPosition;
