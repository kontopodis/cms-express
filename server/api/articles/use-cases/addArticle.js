import ErrorLog from "../../../modules/errorLog/errorLog.js";
import makeArticle from "../article/index.js"

/**
 * Creates a use case that validates and persists article data.
 *
 * @param {Object} articleDB - Data-access object used to save article entities.
 * @param {(article: Object) => Promise<{changes: number}>} articleDB.addArticle
 * Inserts an article and reports the number of affected rows.
 * @returns {(articleData: Object) => Promise<boolean>} Adds an article and
 * reports whether exactly one row was inserted.
 */
const makeAddArticle = (articleDB) => {
  /**
   * Builds an article entity, persists it, and returns whether insertion succeeded.
   *
   * @param {Object} articleData - Article fields used to construct the entity.
   * @returns {Promise<boolean>} True when one row was inserted; false otherwise.
   */
  const addArticle = async (articleData) => {
    const article = makeArticle(articleData);
    const res = await articleDB.addArticle(article);
    if (res.changes == 1) {
      return true;
    } else {
      // Record an unexpected insert result for diagnosis.
      ErrorLog.newError(res)
      return false;
    }
  }
  return addArticle
};

export default makeAddArticle;
