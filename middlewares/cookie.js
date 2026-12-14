import jwt from "../modules/jwt/index.js"

const CookieMiddleWare = (req, res, next) => {

  
  let cookie = req.cookies
  console.log(cookie)
    next()
};


export default CookieMiddleWare;
