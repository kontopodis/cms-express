import makeUser from "../user/index.js"
import encryptPassword from "../../modules/encrypt.js"
import validators from "../../modules/index.js"
import responses from "../../../modules/responses.js"

/**
 * Creates a use case that validates and persists a new user.
 *
 * @param {{userDB: Object}} dependencies - Dependencies for user creation.
 * @returns {(userInfo: Object) => Promise<Object>} Function that creates a user or returns an API error response.
 */
const makeAddUser = ({userDB}) => {
 return async function addUser(userInfo){
    const db = userDB;

   // Validate credentials before querying the database or creating the user entity.
    if (
      validators.isValidEmail(userInfo.email) &&
      validators.isValidPassword(userInfo.password)
    ) {

      const usrInDB = await db.findByEmail(userInfo.email)

      if(!usrInDB){
        const user = makeUser(userInfo);

        // Store only the encrypted password, never the submitted plaintext value.
        let hash = await encryptPassword(user.getPassword());
        user.setPassword(hash);
        let res = await db.addUser(user);
 
        // The adapter reports the number of rows inserted in its result.
        if (res.changes === 1) {
          return responses.created
        } else {
          return responses.internalError
        }
      }else{
        
        return responses.userExists
      }

    } else {
      return responses.badRequest
    }
  };
  
};
export default makeAddUser;
