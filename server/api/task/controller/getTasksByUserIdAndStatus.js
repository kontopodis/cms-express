import responses from "../../../modules/responses.js";

/**
 * Creates a controller that retrieves a user's tasks by status.
 *
 * @param {(userId: string, status: string) => Promise<Object[]>}
 * findByUserIdAndStatus - Filtered task lookup use case.
 * @returns {(httpRequest: Object) => Promise<Object>} Filtered task-list handler.
 */
const makeGetTasksByUserIdAndStatus = (findByUserIdAndStatus) => {
  return async function getTasksByUserIdAndStatus(httpRequest) {
    const userId = httpRequest.query?.userId;
    const status = httpRequest.query?.status;
    if (!userId || !status) {
      return responses.badRequest;
    }

    return {
      statusCode: 200,
      body: await findByUserIdAndStatus(userId, status),
    };
  };
};

export default makeGetTasksByUserIdAndStatus;
