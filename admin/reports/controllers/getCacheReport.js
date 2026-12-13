import jwt from "../../../modules/jwt/index.js"
import responses from "../../../modules/responses.js"
const makeGetCacheReport = (getReport) =>{
return async function getCacheReports (httpRequest) {
    const token = httpRequest.headers.token;    
    const user = jwt.getTokensUser(token);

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