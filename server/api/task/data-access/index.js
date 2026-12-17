import makeDB from "../../../modules/db.js"
import taskMakeDB from "./task.js"
const taskDB = taskMakeDB(makeDB)
export default taskDB