import { insertToken, deleteToken, getTokensUser,flushAll,getAll,cleanup } from "../../../modules/jwt/jwt-cache.js"
const makeGetCacheReport = () => {
   return function getCacheReport(){
              let tokens = []
      getAll().map((token)=>{
        let tempuser = getTokensUser(token)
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