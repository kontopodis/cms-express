/**
 * Creates database operations for article records.
 *
 * @param {Function} makeDB - Creates a database connection or handle.
 * @returns {Object} Frozen article database methods.
 */
const makeArticleDB = (makeDB)=>{

    /** Finds one article row by its ID, or returns undefined when no row matches. */
    const findById = async (id)=>{
        let db =  await makeDB()
        // Bind the ID as a parameter rather than interpolating it into SQL.
        let sql = "SELECT * FROM cmsArticle WHERE id=?"
        return await db.get(sql,id)
    }

    /** Returns all article rows from the database. */
    const findAll = async () =>{
        let db =  await makeDB()
        let sql = "SELECT * FROM cmsArticle"
        return await db.all(sql)
    }

    /**
     * Inserts an article using the values exposed by its domain getters.
     *
     * @param {Object} article - Article entity with the required get* methods.
     * @returns {Promise<Object>} Database result from the INSERT operation.
     */
    const addArticle = async (article)=>{
        let db = await makeDB();
        // Named bindings keep article values separate from the SQL statement.
        let sql = `INSERT INTO cmsArticle
      (id,authorId,title,content,imageUrl,createdOn,lastEditedOn) 
      VALUES(:id,:authorId,:title,:content,:imageUrl,:createdOn,:lastEditedOn)`;
        let obj = {
          ":id": article.getId(),
          ":authorId": article.getAuthorsId(),
          ":title": article.getTitle(),
          ":content": article.getContent(),
          ":imageUrl": article.getImageUrl(),
          ":createdOn": article.getCreatedOn(),
          ":lastEditedOn": article.getLastEditedOn(),
        };
        let res = await db.run(sql, obj);

        return await res;
    
    }

    /**
     * Updates an existing article's editable fields and last-edited timestamp.
     *
     * @param {Object} article - Article entity with the required get* methods.
     * @returns {Promise<Object>} Database result from the UPDATE operation.
     */
    const updateArticle = async (article)=>{
      
        let db = await makeDB();
        // ID identifies the row; author and creation fields are intentionally unchanged.
        let sql = `update cmsArticle set title= :title, content= :content ,imageUrl= :imageUrl, lastEditedOn = :lastEditedOn where id= :id`  
        let obj = {
          ":id":article.getId(),
          ":title": article.getTitle(),
          ":content": article.getContent(),
          ":imageUrl": article.getImageUrl(),
          ":lastEditedOn": article.getLastEditedOn(),
          
        };
    
        let res = await db.run(sql,obj)
        return await res;
    }

    /** Deletes an article by ID and returns the database operation result. */
    const deleteArticle = async (id) =>{
        let db =  await makeDB()
        let sql = "DELETE FROM cmsArticle WHERE id=?"
        return await db.run(sql,id)
    }

    return Object.freeze({
        findById,
        findAll,
        addArticle,
        updateArticle,
        deleteArticle
        
    })

}

export default makeArticleDB