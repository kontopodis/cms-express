import fs from "fs"

const getLogs = () => {
var files = fs.readdirSync(process.env.ERROR_LOG_PATH);
let response = []
files.map((file=>{
let data = fs.readFileSync(process.env.ERROR_LOG_PATH+file)
let parsedData = JSON.parse(data)
response.push({
    file,
    data: parsedData
})
}))

return response
}

export default getLogs