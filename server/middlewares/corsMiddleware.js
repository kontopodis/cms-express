const CorsMiddleware = (req, res, next) => {
    var corsOptions = {
        origin: [process.env.URL],
        default: process.env.URL,
        optionsSuccessStatus: 200, // some legacy browsers (IE11, various SmartTVs) choke on 204
    };
    // Setting the origin based on the environment. In development, allow localhost for testing purposes. In production, restrict to the specified URL.
    if (process.env.NODE_ENV === "DEVELOPEMENT") {
        corsOptions.origin = [process.env.URL, 'http://localhost:5173', 'http://localhost:3000', 'http://192.168.1.34'];
        corsOptions.host = [process.env.URL, 'localhost:5173', 'localhost:3000', '192.168.1.34'];
    } else {
        corsOptions.origin = process.env.URL;
    }

    const origin = req.headers.origin;
    const host = req.headers.host;

    if (corsOptions.origin.includes(origin) && corsOptions.host.includes(host)) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS, PATCH');
        res.setHeader('Access-Control-Allow-Headers', 'content-type , authorization, access-control-allow-origin');
        res.setHeader('Access-Control-Allow-Credentials', 'true');
        console.log("Within: ",origin, host)
        console.log(req.headers)
        next();
    } else{
        console.log(origin, host)
      res.setHeader('Access-Control-Allow-Methods', 'GET');
      res.setHeader('Access-Control-Allow-Headers', 'content-type');
      res.setHeader('Access-Control-Allow-Credentials', 'false');
      next();
    }
   

};

export default CorsMiddleware;    