import esHTML from "../../../modules/escapeHTML.js"
import ErrorLog from "../../../modules/errorLog/errorLog.js";

/**
 * HTTP request shape accepted by the get-all-articles controller.
 *
 * @typedef {Object} HttpRequest
 */

/**
 * Article data returned by the get-all-articles use case.
 *
 * @typedef {Object} Article
 * @property {string} [id] - Article ID.
 * @property {string} [authorId] - Author ID.
 * @property {string} [title] - Article title.
 * @property {string} content - Stored article content.
 * @property {string} [imageUrl] - Article image URL.
 */

/**
 * Response shape returned for a successful article-list request.
 *
 * @typedef {Object} GetAllArticlesResponse
 * @property {number} statusCode - HTTP status code.
 * @property {Article[]} body - Articles returned to the client.
 */

/**
 * Creates the controller handler that retrieves all articles.
 *
 * @param {() => (Article[]|Promise<Article[]>)} getAllArticles
 * Use-case function that returns every available article.
 * @returns {(httpRequest: HttpRequest) => Promise<GetAllArticlesResponse>}
 * Controller handler for the article-list request.
 */
const makeFindAllArticles = (getAllArticles) => {
  /**
   * Retrieves all articles and converts escaped content into readable HTML
   * entities before returning the response.
   *
   * @param {HttpRequest} httpRequest - Incoming HTTP request.
   * @returns {Promise<GetAllArticlesResponse>} API response containing all articles.
   */
  return async function findAllArticles (httpRequest){
    // Load the articles from the use case.
    const articles = await getAllArticles()

    // Decode stored content for each article before sending it to the client.
    articles.forEach((article)=>{
article.content = esHTML.unescape(article.content)

    })
    
    // Return a successful response containing the prepared article list.
    return {
      statusCode: 201,
      body: articles,
    };
  }
};

export default  makeFindAllArticles;
