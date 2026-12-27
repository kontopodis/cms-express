import jwt from "../modules/jwt/index.js"

/** Allows a request through only when its cookie token is cached and verifies. */
const jwtMiddleware = (req, res, next) => {

  let token = req.cookies.token
    console.log(token)
  if (!token) {
    forbitenResponse(res);

  } else {
    let cachedUser = jwt.getTokensUser(token);
    // Require both a server-side session entry and a valid signed token.
    let validToken = jwt.verifyToken(token)

    let all = jwt.getAll()
  

    if (cachedUser && validToken) {

      next();
    } else {

      forbitenResponse(res);
      
    }
  } 
};

const forbitenResponse = (res) => {
  // Keep the rejected response format consistent for protected API routes.
  const message = {
    code: 403,
    message: "You are not authorized to have access to this route",
  };
  res.type("json");
  res.status(403).send(message);
};
export default jwtMiddleware;
