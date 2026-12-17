/**
 * Creates a use case that retrieves an article by its ID.
 *
 * @param {{findById: (id: string) => Promise<Object|undefined>}} articleDB - Article database adapter.
 * @returns {(id: string) => Promise<Object|undefined>} Function that returns the matching row, if found.
 */
const makeGetArticleById = (articleDB)=>{
    /** Retrieves the article matching the supplied ID. */
    const getArticleById = async (id)=>{
        return await articleDB.findById(id)
    }
    return getArticleById 
}
export default makeGetArticleById