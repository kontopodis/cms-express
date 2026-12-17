import ErrorLog from "../../../modules/errorLog/errorLog.js";
import jwt from "../../../modules/jwt/index.js"
import responses from "../../../modules/responses.js"
import modules from "../../modules/index.js"
import {findAll , findById ,findByRole} from "../use-cases/index.js"

/** Creates a controller that returns a role-appropriate user list without passwords. */
const makeGetUsers = () => {
  return async function getUsers (httpRequest){
    const token = httpRequest.headers.token
    const user = jwt.getTokensUser(token)

    if(user.role === "admin"){
      // Administrators can view all users.
      try {

        const payload = await findAll();

        var withHiddenData = [];
        payload.forEach(element => {

          element.password = "HasBeenRemoved"
          withHiddenData.push(element)

        });
        return {
          statusCode: responses.ok.statusCode,
          body: withHiddenData,
        };
      } catch (error) {
        
        ErrorLog.newError(error)
        return responses.internalError
      }
    } else if (user.role === "moderator") 
      {
      // Moderators can view reader accounts only.
      try {
        
        const payload = await findByRole("reader");
        
        
          var withHiddenData = [];

            payload.forEach((element)=>{

              element.password = "HasBeenRemoved"
              withHiddenData.push(element)

          })
  
    
        return {
          statusCode: responses.ok.statusCode,
          body: withHiddenData,
        };
      } catch (error) {
        // TODO: Error logging
        ErrorLog.newError(error)
        return responses.internalError
      }
    }
    else if (user.role === "reader") 
      {
      // Readers can view only their own account.
      try {
        
        const payload = await findById(user.id);

          payload.password = "HasBeenRemoved"
  
        return {
          statusCode: responses.ok.statusCode,
          body: [payload],
        };
      } catch (error) {
        ErrorLog.newError(error)
        return responses.internalError
      }
    } else {
      return responses.notAuthorised
    }


  }
};

export default makeGetUsers
