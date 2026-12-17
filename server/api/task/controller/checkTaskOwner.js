import responses from "../../../modules/responses.js";

/**
 * Creates a controller that checks whether a user owns a task.
 *
 * @param {(taskId: string, userId: string) => Promise<boolean>} isTaskOwner
 * Ownership-check use case.
 * @returns {(httpRequest: Object) => Promise<Object>} Ownership-check handler.
 */
const makeCheckTaskOwner = (isTaskOwner) => {
  return async function checkTaskOwner(httpRequest) {
    const taskId = httpRequest.query?.taskId;
    const userId = httpRequest.query?.userId;
    if (!taskId || !userId) {
      return responses.badRequest;
    }

    return {
      statusCode: 200,
      body: await isTaskOwner(taskId, userId),
    };
  };
};

export default makeCheckTaskOwner;
