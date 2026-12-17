import jwt from "../../../modules/jwt/index.js"
import responses from "../../../modules/responses.js"

/**
 * Creates a controller for retrieving the error-log report.
 *
 * @param {() => Object} getReport - Supplies the current error-log report.
 * @returns {(httpRequest: Object) => Promise<Object>} Report request handler.
 */
const makeGetLogReport = (getReport) =>{
return async function getLogReport (httpRequest) {
    const token = httpRequest.headers.token;    
    const user = jwt.getTokensUser(token);

  // Restrict access to error-log data to administrators.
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
export default makeGetLogReport