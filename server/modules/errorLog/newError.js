import fs from "fs";


// Store each day's error records in a filename based on the UTC calendar date.
const getTodaysFilename= ()=>{
const dateObj = new Date();
const month   = dateObj.getUTCMonth() + 1; // months from 1-12
const day     = dateObj.getUTCDate();
const year    = dateObj.getUTCFullYear();

let filename = process.env.ERROR_LOG_PATH+day+"-"+month+"-"+year+".json"
return filename
}

/** Appends an error record to today's file, creating the file when needed. */
const newError = (error) =>{
let filename = getTodaysFilename()
var jsonData = ""
if(fs.existsSync(filename)){
    let data = fs.readFileSync(filename)
    let parsedData = JSON.parse(data)
    let errorObject = {
        timestamp: new Date(),
        error: error
    }
    parsedData.errors.push(errorObject)
    jsonData = JSON.stringify(parsedData, null, 2);

}else{
    let data = {
        date : new Date(),
        errors: [error]        
    }
    jsonData = JSON.stringify(data, null, 2);

}
let response = {msg: "",error:""}
fs.writeFileSync(filename, jsonData, 'utf8', (err) => {
    if (err) {
        response = {msg:'Error writing to file', error: err};
    } else {
        response = {msg:'Data written to file', error: "None"};
    }
});

if (response.msg === ""){
    response = {msg:'Data written to file', error: "None"};
}

return response

}

export default newError


