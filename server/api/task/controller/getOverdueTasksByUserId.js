import responses from "../../../modules/responses.js";

/**
 * Creates a controller that retrieves overdue tasks for a user.
 *
 * @param {(userId: string) => Promise<Object[]>} findOverdueByUserId
 * Overdue task lookup use case.
 * @returns {(httpRequest: Object) => Promise<Object>} Overdue task-list handler.
 */
const makeGetOverdueTasksByUserId = (findOverdueByUserId) => {
  return async function getOverdueTasksByUserId(httpRequest) {
    const userId = httpRequest.query?.userId;
    if (!userId) {
      return responses.badRequest;
    }

    return {
      statusCode: 200,
      body: await findOverdueByUserId(userId),
    };
  };
};

export default makeGetOverdueTasksByUserId;
