import responses from "../../../modules/responses.js";

/**
 * Creates a controller that deletes a task by ID without role checks.
 *
 * @param {(id: string) => Promise<boolean>} deleteTaskById - Task deletion use case.
 * @returns {(httpRequest: Object) => Promise<Object>} Task deletion handler.
 */
const makeDeleteTask = (deleteTaskById) => {
  return async function deleteTask(httpRequest) {
    const id = httpRequest.body?.id;
    if (!id) {
      return responses.badRequest;
    }

    const deleted = await deleteTaskById(id);
    return deleted ? responses.ok : responses.internalError;
  };
};

export default makeDeleteTask;
