import responses from "../../../modules/responses.js"
import esHTml from "../../../modules/escapeHTML.js"

/**
 * HTTP request shape used by the get-article-by-ID controller.
 *
 * @typedef {Object} HttpRequest
 * @property {Object} query - HTTP query parameters.
 * @property {string} [query.id] - ID of the article to retrieve.
 */

/**
 * Article data returned by the get-article-by-ID use case.
 *
 * @typedef {Object} Article
 * @property {string} [id] - Article ID.
 * @property {string} [authorId] - Author ID.
 * @property {string} [title] - Article title.
 * @property {string} content - Stored article content.
 * @property {string} [imageUrl] - Article image URL.
 */

/**
 * API response returned for an article lookup.
 *
 * @typedef {Object} ControllerResponse
 * @property {number} statusCode - HTTP status code.
 * @property {Article|string} [body] - Retrieved article or an error message.
 */

/**
 * Creates the controller handler that retrieves a single article by ID.
 *
 * @param {(id: string) => (Article|null|undefined|Promise<Article|null|undefined>)}
 * getArticleById - Use-case function that finds an article.
 * @returns {(httpRequest: HttpRequest) => Promise<ControllerResponse>}
 * Controller handler for the article lookup request.
 */
const makeGetArticleById = (getArticleById) => {
  /**
   * Reads the article ID from the query parameters, retrieves the article,
   * and prepares its stored content for the API response.
   *
   * @param {HttpRequest} httpRequest - Incoming HTTP request.
   * @returns {Promise<ControllerResponse>} API response for the operation.
   */
  return async function findArticleById(httpRequest){
    // The requested article ID is supplied through the query string.
    const id = httpRequest.query.id;

    // Retrieve the matching article from the use case.
    var article = await getArticleById(id);

    // Return bad request when no article matches the supplied ID.
    if(!article){
      return responses.badRequest
    }else{
      // Decode stored content before returning the article.
      article.content = esHTml.unescape(article.content)

      // Return the prepared article with a successful status.
      return {
        statusCode: 201,
        body: article,
      };
    }
 
  }
};

export default  makeGetArticleById;
