/**
 * Creates a use case that checks whether a user owns a task.
 *
 * @param {Object} taskDB - Task data-access object.
 * @param {(taskId: string, userId: string) => Promise<boolean>} taskDB.isTaskOwner
 * Checks the task's stored owner against the supplied user ID.
 * @returns {(taskId: string, userId: string) => Promise<boolean>}
 * Resolves to true when the user owns the task.
 */
const makeIsTaskOwner = (taskDB) => {
  return async function isTaskOwner(taskId, userId) {
    return await taskDB.isTaskOwner(taskId, userId);
  };
};

export default makeIsTaskOwner;
