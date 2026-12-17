import responses from "../../../modules/responses.js";

/**
 * Creates a controller that retrieves a task by query-string ID.
 *
 * @param {(id: string) => Promise<Object|undefined>} findById - Task lookup use case.
 * @returns {(httpRequest: Object) => Promise<Object>} Task lookup handler.
 */
const makeGetTaskById = (findById) => {
  return async function getTaskById(httpRequest) {
    const id = httpRequest.query?.id;
    if (!id) {
      return responses.badRequest;
    }

    const task = await findById(id);
    return task
      ? { statusCode: 200, body: task }
      : responses.badRequest;
  };
};

export default makeGetTaskById;
