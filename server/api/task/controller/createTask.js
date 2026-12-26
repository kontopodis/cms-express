import responses from "../../../modules/responses.js";
import jwt from "../../../modules/jwt/index.js";
/**
 * Creates a controller that accepts and persists a task without role checks.
 *
 * @param {(taskData: Object) => Promise<boolean>} addTask - Task creation use case.
 * @returns {(httpRequest: Object) => Promise<Object>} Task creation handler.
 */
const makeCreateTask = (addTask) => {
  return async function createTask(httpRequest) {
   
    const token = httpRequest.headers.token;
    const user = jwt.getTokensUser(token);
    const body = httpRequest.body || {};

    if (!user.id || !body.title) {
      return responses.badRequest;
    }
   
    let tempTask = {
      userId: user.id,
      title: body.title,
      description: body.description,
      status: body.status,
      priority: body.priority,
      dueDate: body.dueDate,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    const created = await addTask(tempTask);
    console.log(created)
    return created ? responses.created : responses.internalError;
  };
};

export default makeCreateTask;
