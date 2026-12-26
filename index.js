import {app} from './server/server.js'

const port  = process.env.NODE_ACTICE_PORT
// You may delete the next line
// Start the HTTP server using the port selected above.
app.listen(port, function () {
    console.log(`Running on http://localhost:${port}/`)
});

//create your app.listen() in a file higher in folder
//and use:
// export default app


