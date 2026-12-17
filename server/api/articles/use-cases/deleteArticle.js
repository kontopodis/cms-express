import ErrorLog from "../../../modules/errorLog/errorLog.js"

/**
 * Creates a use case that deletes articles through the database adapter.
 *
 * @param {{deleteArticle: (id: string) => Promise<any>}} articleDB - Article database adapter.
 * @returns {(id: string) => Promise<boolean>} Function that reports success as a boolean.
 */
const makeDeleteArticle = (articleDB) =>{
    /** Deletes the article with the given ID and reports whether the DB result is truthy. */
    const deleteArticle = async (id) =>{
        
        const res = await articleDB.deleteArticle(id)
        if(res){
            // Treat a truthy database result as a successful operation.
            return true
        }else{
            // Log falsy database results to aid diagnosis of failed deletions.
            ErrorLog.newError(res)
            return false
        }
    }
    return deleteArticle
}
export default makeDeleteArticle