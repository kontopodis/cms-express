import jwt from "../../../modules/jwt/index.js"
import responses from "../../../modules/responses.js"
import {updateUser as updateUserUC} from "../use-cases/index.js"
import ErrorLog from "../../../modules/errorLog/errorLog.js";

/** Creates a controller for role changes and self-service user profile updates. */
const makeUpdateUser = () => {
  return async function updateUser (httpRequest){
    const headers = {
      "Content-Type": "application/json",
    };
    try {
      const email = httpRequest.body.email;
      const setting = httpRequest.body.case;
      const value = httpRequest.body.value;

      const token = httpRequest.headers.token;
      if (setting && value && token) {
        let user = jwt.getTokensUser(token);

        if (
          setting === "toAdmin" ||
          setting === "toModerator" ||
          setting === "toReader"
        ) {
 
          // Only administrators may change another user's role, selected by email.
          if (user.role === "admin" && email) {
            const updateCase = {
              email: email,
              case: setting,
              value: value,
            };
       
         
         return await updateUserUC(updateCase);
   
          } else {
            return responses.notAuthorised
          }
        } else if (
          setting === "email" ||
          setting === "password" ||
          setting === "username"
        ) {
          // Profile changes always target the authenticated user's own ID.
          const updateCase = {
            id: user.id,
            case: setting,
            value: value,
          };

         return await updateUserUC(updateCase);

        } else {
          return responses.notAuthorised
        }
      } else {
        return responses.badRequest
      }
    } catch (error) {
            // TODO: Error logging
      ErrorLog.newError(error)
      return responses.internalError
    }
  }
};

export default makeUpdateUser;
