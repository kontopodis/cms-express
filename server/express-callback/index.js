import ErrorLog from '../modules/errorLog/errorLog.js'

/** Adapts a controller to Express by translating its request and response shapes. */
const makeExpressCallback = (controller)=> {
    return (req, res) => {
  // Pass only the request properties used by the application's controllers.
      const httpRequest = {
        body: req.body,
        query: req.query,
        params: req.params,
        ip: req.ip,
        method: req.method,
        path: req.path,
        headers: req.headers
      }

      controller(httpRequest)
        .then(httpResponse => {
          // Apply controller-provided headers and status before sending its body.
          if (httpResponse.headers) {
            res.set(httpResponse.headers)
          }
          res.type('json')
          res.status(httpResponse.statusCode).send(httpResponse.body)
        })
        .catch(err => {
          // Log unexpected controller failures and return a generic server error.
          ErrorLog.newError(err)
            res.status(500).send({ error: 'An unkown error occurred.' })
      
        })
    }
  }
  export default makeExpressCallback