import makeArticle from "../article/index.js"
import responses from "../../../modules/responses.js"
import ErrorLog from "../../../modules/errorLog/errorLog.js"
const makeUpdateArticle = (articleDB) =>{
    const updateArticle = async (articleData)=>{
        const article = makeArticle(articleData)
        const res = await articleDB.updateArticle(article)

        if(res.changes === 1 ){
            return responses.ok
        }else{
            ErrorLog.newError(res)
            return responses.internalError
        }
    }
    return updateArticle
}
export default makeUpdateArticle