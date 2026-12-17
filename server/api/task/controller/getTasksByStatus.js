import responses from "../../../modules/responses.js";

/**
 * Creates a controller that retrieves tasks by status.
 *
 * @param {(status: string) => Promise<Object[]>} findByStatus - Status lookup use case.
 * @returns {(httpRequest: Object) => Promise<Object>} Status-filtered task-list handler.
 */
const makeGetTasksByStatus = (findByStatus) => {
  return async function getTasksByStatus(httpRequest) {
    const status = httpRequest.query?.status;
    if (!status) {
      return responses.badRequest;
    }

    return {
      statusCode: 200,
      body: await findByStatus(status),
    };
  };
};

export default makeGetTasksByStatus;
