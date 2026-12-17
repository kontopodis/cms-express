import responses from "../../../modules/responses.js";

/**
 * Creates a controller that deletes all tasks for a user without role checks.
 *
 * @param {(userId: string) => Promise<boolean>} deleteTasksByUserId
 * Bulk task deletion use case.
 * @returns {(httpRequest: Object) => Promise<Object>} Bulk deletion handler.
 */
const makeDeleteTasksByUserId = (deleteTasksByUserId) => {
  return async function deleteTasksForUser(httpRequest) {
    const userId = httpRequest.body?.userId;
    if (!userId) {
      return responses.badRequest;
    }

    const deleted = await deleteTasksByUserId(userId);
    return deleted ? responses.ok : responses.internalError;
  };
};

export default makeDeleteTasksByUserId;
