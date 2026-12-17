import jwt from "../../../modules/jwt/index.js"
import responses from "../../../modules/responses.js"

/**
 * Creates a controller for retrieving the cache report.
 *
 * @param {() => Object} getReport - Supplies the current cache report.
 * @returns {(httpRequest: Object) => Promise<Object>} Report request handler.
 */
const makeGetCacheReport = (getReport) =>{
return async function getCacheReports (httpRequest) {
    const token = httpRequest.headers.token;    
    const user = jwt.getTokensUser(token);

    // Restrict access to cache data to administrators.
    if (user.role === "admin") {
     let tokens = getReport()

     return {
        statusCode: 200,
        body: tokens
      }
      
    } else {
      return responses.notAuthorised
      };
    }
  }
export default makeGetCacheReport