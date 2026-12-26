import ErrorLog from "../../../modules/errorLog/errorLog.js";
import makeTask from "../task/index.js";

/**
 * Creates a use case that validates and persists task data.
 *
 * @param {Object} taskDB - Data-access object used to save task entities.
 * @param {(task: Object) => Promise<{changes: number}>} taskDB.addTask
 * Inserts a task and reports the number of affected rows.
 * @returns {(taskData: Object) => Promise<boolean>} Adds a task and reports
 * whether exactly one row was inserted.
 */
const makeAddTask = (taskDB) => {
  /**
   * Builds a task entity, persists it, and returns whether insertion succeeded.
   *
   * @param {Object} taskData - Task fields used to construct the entity.
   * @returns {Promise<boolean>} True when one row was inserted; false otherwise.
   */
  const addTask = async (taskData) => {
        console.log(taskData)
var task = null;
        try{
task = makeTask(taskData);
  }
  catch (e){
    console.log("error",e)
  }
    


    const res = await taskDB.addTask(task);
      console.log(res)
     if (res.changes === 1) {
      return true;
    } else {
      // Record an unexpected insert result for diagnosis.
      //ErrorLog.newError(res);
      return false;
    }
  };

  return addTask;
};

export default makeAddTask;