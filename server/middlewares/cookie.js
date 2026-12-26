import jwt from "../modules/jwt/index.js"

const CookieMiddleWare = (req, res, next) => {

  
  let cookie = req.cookies

  req.headers.token = cookie.token

    next()
};


export default CookieMiddleWare;
