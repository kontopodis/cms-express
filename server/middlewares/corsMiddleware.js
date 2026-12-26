const CorsMiddleware = (req, res, next) => {
    var corsOptions = {
  origin: [process.env.URL],
  default: process.env.URL,
  optionsSuccessStatus: 200, // some legacy browsers (IE11, various SmartTVs) choke on 204
};
// Setting the origin based on the environment. In development, allow localhost for testing purposes. In production, restrict to the specified URL.
if (process.env.NODE_ENV === "DEVELOPEMENT") {
    corsOptions.origin = [process.env.URL, 'http://localhost:5173','http://localhost:3000'];
} else {
    corsOptions.origin = process.env.URL;
}

const origin = req.headers.origin;

if (corsOptions.origin.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
}
res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS, PATCH');
res.setHeader('Access-Control-Allow-Headers', 'content-type, authorization,access-control-allow-origin');
res.setHeader('Access-Control-Allow-Credentials', 'true');
  next();
};

export default CorsMiddleware;    