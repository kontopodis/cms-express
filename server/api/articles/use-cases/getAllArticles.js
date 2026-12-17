/**
 * Creates a use case that retrieves all article records.
 *
 * @param {{findAll: () => Promise<Array<Object>>}} articleDB - Article database adapter.
 * @returns {() => Promise<Array<Object>>} Function that returns all article rows.
 */
const makeGetAllArticles = (articleDB)=>{
    /** Retrieves all articles by delegating to the database adapter. */
    const getAllArticles = async ()=>{
        return await articleDB.findAll()
    }
    return getAllArticles
}
export default makeGetAllArticles