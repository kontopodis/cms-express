import { insertToken, deleteToken, getTokensUser,flushAll,getAll,cleanup } from "../../../modules/jwt/jwt-cache.js"

/** Creates a report containing each cached token and its associated user. */
const makeGetCacheReport = () => {
   return function getCacheReport(){
              let tokens = []
      getAll().map((token)=>{
        let tempuser = getTokensUser(token)
        // Mask the password field on the cached user object before reporting it.
        tempuser.password = "HasBeenRemoved"
        let ob = {
          token,
          user:tempuser
        }
        tokens.push(ob)
      })
      return tokens
    }
}

export default makeGetCacheReport