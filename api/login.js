import jwt from "../modules/jwt/index.js"
import bcrypt from "bcrypt"
import userDB from "../api/users/data-access/index.js"
import userService from "./users/use-cases/index.js"
import responses from "../modules/responses.js"
import ErrorLog from "../modules/errorLog/errorLog.js"
const login = async (httpRequest) => {
      const headers = {
        "Content-Type": "application/json",
      };
      try {
        let emailJS = httpRequest.body.email
        let pass = httpRequest.body.password
        

        if(!emailJS || !pass){
            return responses.badRequest
        }else{
          let emailL = emailJS.toLowerCase() 
          let email = emailL.trim()
          
          let userServiceRes = await userService.findByEmail(email)
          let user = userServiceRes.body
          
                
          
            if(!user){
              
                return responses.notAthenticated
            }else{

                let match = await bcrypt.compare(pass,user.password)
                
                if(match){
                    let token = jwt.generateToken(user)
                    jwt.insertToken(token,user)
                    let update = {
                      case:"login",
                      id: user.id
                    }

                   const upd = await userService.updateUser(update)
                    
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
  