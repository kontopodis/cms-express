import makeArticle from "../article/index.js"
import responses from "../../../modules/responses.js"
import ErrorLog from "../../../modules/errorLog/errorLog.js"

/**
 * Creates a use case that updates an article and maps the database result to an API response.
 *
 * @param {{updateArticle: (article: Object) => Promise<{changes: number}>}} articleDB - Article database adapter.
 * @returns {(articleData: Object) => Promise<Object>} Function that updates an article.
 */
const makeUpdateArticle = (articleDB) =>{
    /** Builds an article entity, persists its update, and returns the matching response. */
    const updateArticle = async (articleData)=>{
        // Convert the supplied article properties into the domain entity expected by the adapter.
        const article = makeArticle(articleData)
        const res = await articleDB.updateArticle(article)

        // Consider the update successful only when exactly one row was changed.
        if(res.changes === 1 ){
            return responses.ok
        }else{
            // Log unexpected database results before returning an internal error response.
            ErrorLog.newError(res)
            return responses.internalError
        }
    }
    return updateArticle
}
export default makeUpdateArticle