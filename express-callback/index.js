import ErrorLog from '../server/modules/errorLog/errorLog.js'
import {userCache} from '../server/server.js.js'
const makeExpressCallback = (controller)=> {
    return (req, res) => {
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
       
          if (httpResponse.headers) {
            res.set(httpResponse.headers)
          }
          res.type('json')
          res.status(httpResponse.statusCode).send(httpResponse.body)
        })
        .catch(err => {
          ErrorLog.newError(err)
            res.status(500).send({ error: 'An unkown error occurred.' })
      
        })
    }
  }
  export default makeExpressCallback