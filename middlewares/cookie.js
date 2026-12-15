import jwt from "../server/modules/jwt/index.js"

const CookieMiddleWare = (req, res, next) => {

  
  let cookie = req.cookies

    next()
};


export default CookieMiddleWare;
