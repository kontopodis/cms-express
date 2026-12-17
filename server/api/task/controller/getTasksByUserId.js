import responses from "../../../modules/responses.js";

/**
 * Creates a controller that retrieves tasks for a user.
 *
 * @param {(userId: string) => Promise<Object[]>} findByUserId - User task lookup use case.
 * @returns {(httpRequest: Object) => Promise<Object>} User task-list handler.
 */
const makeGetTasksByUserId = (findByUserId) => {
  return async function getTasksByUserId(httpRequest) {
    const userId = httpRequest.query?.userId;
    if (!userId) {
      return responses.badRequest;
    }

    return {
      statusCode: 200,
      body: await findByUserId(userId),
    };
  };
};

export default makeGetTasksByUserId;
