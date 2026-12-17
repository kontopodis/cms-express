import jwt from "../../../modules/jwt/index.js"
import responses from "../../../modules/responses.js"
import esHTML from "../../../modules/escapeHTML.js"
import ErrorLog from "../../../modules/errorLog/errorLog.js"

/**
 * HTTP request shape used by the create article controller.
 *
 * @typedef {Object} HttpRequest
 * @property {Object} headers - HTTP request headers.
 * @property {string} [headers.token] - JWT used to identify and authorize the user.
 * @property {Object} body - Article fields submitted by the client.
 * @property {string} [body.title] - Article title.
 * @property {string} [body.content] - Article content.
 * @property {string} [body.imageUrl] - Article image URL.
 */

/**
 * Standard API response shape returned by the controller.
 *
 * @typedef {Object} ControllerResponse
 * @property {number} statusCode - HTTP status code.
 * @property {string} message - Human-readable response message.
 */

/**
 * Creates the controller handler that adds a new article.
 *
 * @param {(article: Object) => (boolean|Promise<boolean>)} addArticle
 * Use-case function that persists a prepared article.
 * @returns {(httpRequest: HttpRequest) => Promise<ControllerResponse>}
 * Controller handler for the article creation request.
 */
const makeCreateArticle = (addArticle) => {
  /**
   * Authenticates the request, validates the submitted article data, and
   * delegates persistence to the article use case.
   *
   * @param {HttpRequest} httpRequest - Incoming HTTP request.
   * @returns {Promise<ControllerResponse>} API response for the operation.
   */
  return async function createArticle (httpRequest){
    // Resolve the request user from the JWT before authorizing the action.
    const token = httpRequest.headers.token;
    
    const user = jwt.getTokensUser(token);

    // Only administrators and moderators may create articles.
    if (user.role === "admin" || user.role === "moderator") {
      const authorId = user.id;
   
      // Read and validate all required article fields.
      const title = httpRequest.body.title;
      const content = httpRequest.body.content
      const imageUrl = httpRequest.body.imageUrl;
      if (authorId && title && content && imageUrl) {
        // Escape user-provided content so it can be stored and rendered safely.
        const article = {
          authorId:authorId,
          title: title,
          content: esHTML.escape(content),
          imageUrl:imageUrl,
        };

        // Persist the prepared article and map the result to an API response.
        const res = await addArticle(article);
        if (res) {
          return responses.created
        } else {
          // Record persistence failures so they can be diagnosed from the error log.
          ErrorLog.newError("Could not create the article")
          return responses.internalError
        }
      } else {
        // Reject requests that omit a required article field.
        return responses.badRequest
      }
    } else {
      // Reject authenticated users who do not have article-management privileges.
      return responses.notAuthorised
      };
    }
  }


export default makeCreateArticle;
