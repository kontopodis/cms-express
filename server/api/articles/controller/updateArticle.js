import jwt from "../../../modules/jwt/index.js"
import responses from "../../../modules/responses.js"
import esHTML from "../../../modules/escapeHTML.js";

/**
 * HTTP request shape used by the update article controller.
 *
 * @typedef {Object} HttpRequest
 * @property {Object} headers - HTTP request headers.
 * @property {string} [headers.token] - JWT used to identify and authorize the user.
 * @property {Object} body - Article fields submitted for the update.
 * @property {string} [body.id] - ID of the article to update.
 * @property {string} [body.title] - Updated article title.
 * @property {string} [body.content] - Updated article content.
 * @property {string} [body.imageUrl] - Updated article image URL.
 */

/**
 * Creates a handler that authorizes and prepares an article update.
 *
 * @param {(article: Object) => any|Promise<any>} updateArticleUC
 * Use-case function that applies the prepared article update.
 * @returns {(httpRequest: HttpRequest) => Promise<any>}
 * Controller handler for the article update request.
 */
const makeUpdateArticle = (updateArticleUC) => {
  /**
   * Checks the user's permissions and required fields, then delegates the update.
   *
   * @param {HttpRequest} httpRequest - Incoming HTTP request.
   * @returns {Promise<any>} Result returned by the update use case or an API error response.
   */
  return async function updateArticle (httpRequest){
    // Resolve the request user from the JWT before authorizing the update.
    const token = httpRequest.headers.token;
    const user = jwt.getTokensUser(token);

    // Only administrators and moderators may update articles.
    if (user.role === "admin" || user.role === "moderator") {
      const id = httpRequest.body.id;
      const authorId = user.id;
      const title = httpRequest.body.title;
      const content = httpRequest.body.content;
      const imageUrl = httpRequest.body.imageUrl;
      // Require all fields before passing an update to the use case.
      if (authorId && title && content && imageUrl && id) {
        // Escape user-provided content before it is stored or rendered.
        const article = {
          id: id,
          authorId: authorId,
          title: title,
          content: esHTML.escape(content),
          imageUrl: imageUrl,
        };

        // Return the use case result directly to the controller caller.
        return await updateArticleUC(article);
      } else {
        // Reject requests that omit any required update field.
        return responses.badRequest
      }
    } else {
      // Reject authenticated users without article-management privileges.
      return responses.notAuthorised
    }
  }
};

export default  makeUpdateArticle;
