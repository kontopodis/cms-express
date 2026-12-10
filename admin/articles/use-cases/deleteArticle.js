import ErrorLog from "../../../modules/errorLog/errorLog.js"

const makeDeleteArticle = (articleDB) =>{
    const deleteArticle = async (id) =>{
        
        const res = await articleDB.deleteArticle(id)
        if(res){
            return true
        }else{
            ErrorLog.newError(res)
            return false
        }
    }
    return deleteArticle
}
export default makeDeleteArticle