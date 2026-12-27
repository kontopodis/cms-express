import jwt from "../modules/jwt/index.js"
import bcrypt from "bcrypt"
import userDB from "./users/data-access/index.js"
import userService from "./users/use-cases/index.js"
import responses from "../modules/responses.js"
import ErrorLog from "../modules/errorLog/errorLog.js"

/** Authenticates credentials and returns a cached access token for the user. */
const login = async (httpRequest) => {
      const headers = {
        "Content-Type": "application/json",
      };
      try {
        let emailJS = httpRequest.body.email
        let pass = httpRequest.body.password
        
console.log(httpRequest.body)
        if(!emailJS || !pass){
            return responses.badRequest
        }else{
          // Normalize email so login lookup is case-insensitive and whitespace-tolerant.
          let emailL = emailJS.toLowerCase() 
          let email = emailL.trim()
          
          let userServiceRes = await userService.findByEmail(email)
          let user = userServiceRes.body
          
          
                
          
            if(!user){
              
                return responses.notAthenticated
            }else{

              // Compare the submitted password with the stored password hash.
                let match = await bcrypt.compare(pass,user.password)
                
                if(match){
                    let token = jwt.generateToken(user)
                  // Cache the token and update the user's last-login record.
                    jwt.insertToken(token,user)
                    let update = {
                      case:"login",
                      id: user.id
                    }

                   const upd = await userService.updateUser(update)
                    
                    // Replace the password field before returning user details to the client.
                    let withHiddenData = user
                    withHiddenData.password = "HasBeenRemoved"
                    
                    return {
                        headers,
                        statusCode:200,
                        body:{
                            code:200,
                            token:token,
                            user:withHiddenData,
                            message:"Login Successfull"
                        }
                    }
                }else{
                    return responses.notAthenticated
                }
            }
        }



      } catch (error) {
        ErrorLog.newError(error)
        return responses.internalError
      }
    }

  
export default login
  