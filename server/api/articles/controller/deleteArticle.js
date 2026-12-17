import jwt from "../../../modules/jwt/index.js"
import responses from "../../../modules/responses.js"

/**
 * HTTP request shape used by the delete article controller.
 *
 * @typedef {Object} HttpRequest
 * @property {Object} headers - HTTP request headers.
 * @property {string} [headers.token] - JWT used to identify and authorize the user.
 * @property {Object} body - Article identifiers submitted by the client.
 * @property {string} [body.id] - ID of the article to delete.
 */

/**
 * Standard API response shape returned by the controller.
 *
 * @typedef {Object} ControllerResponse
 * @property {number} statusCode - HTTP status code.
 * @property {string} message - Human-readable response message.
 */

/**
 * Creates the controller handler that deletes an article.
 *
 * @param {(id: string) => (boolean|Promise<boolean>)} deleteArticleUC
 * Use-case function that removes an article by ID.
 * @returns {(httpRequest: HttpRequest) => Promise<ControllerResponse|undefined>}
 * Controller handler for the article deletion request.
 */
const makeDeleteArticle = (deleteArticleUC) => {
  /**
   * Authenticates the request, validates the article ID, and delegates deletion
   * to the article use case.
   *
   * @param {HttpRequest} httpRequest - Incoming HTTP request.
   * @returns {Promise<ControllerResponse|undefined>} API response for the operation.
   */
  return async function deleteArticle (httpRequest){
    // Resolve the request user from the JWT before authorizing the action.
    const token = httpRequest.headers.token;
    const user = jwt.getTokensUser(token);

    // Only administrators and moderators may delete articles.
    if (user.role === "admin" || user.role === "moderator") {
      const id = httpRequest.body.id;
 
      // Require an article ID before invoking the deletion use case.
      if (id) {
        const res = await deleteArticleUC(id);

        // Map the use-case result to a successful or internal-error response.
        if (res) {
          return responses.ok
        } else {
          return responses.internalError
        }
      }
    } else {
      // Reject authenticated users who do not have article-management privileges.
      return responses.notAuthorised
    }
  }
};

export default  makeDeleteArticle;
