import jwt from "jsonwebtoken"
import ErrorLog from "../errorLog/errorLog.js";

/** Creates a signed access token containing the user's ID and email. */
const generateAccessToken = (user) => {
  const payload = {
    id: user.id,
    email: user.email,
  };

  const secret =
    process.env.JWT_KEY ||
    "$2b$10$rFtc6jbYZHP4Lkp6e/CCruzc9EZPec084CuKOD.Xp00TnlyyAs3c2";
  const options = { expiresIn: process.env.JWT_TIME || "1h" };

  return jwt.sign(payload, secret, options);
};

/**
 * Verifies an access token and returns either its decoded payload or an error message.
 * Verification failures are also recorded in the application error log.
 */
const verifyAccessToken = (token) => {
  const secret =
    process.env.JWT_KEY ||
    "$2b$10$rFtc6jbYZHP4Lkp6e/CCruzc9EZPec084CuKOD.Xp00TnlyyAs3c2";

  try {
    const decoded = jwt.verify(token, secret);
    return { success: true, data: decoded };
  } catch (error) {
    ErrorLog.newError(error)
    return { success: false, error: error.message };
  }
};

export { verifyAccessToken, generateAccessToken };
