import makeDB from "../../../modules/db.js"
import makeArticleDB from "./articleDb.js"

// Create the shared article database adapter using the application's DB factory.
const articleDB = makeArticleDB(makeDB)

// Export the configured adapter for article use cases and controllers.
export default articleDB