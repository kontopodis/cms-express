import fs from "fs";


const getTodaysFilename= ()=>{
const dateObj = new Date();
const month   = dateObj.getUTCMonth() + 1; // months from 1-12
const day     = dateObj.getUTCDate();
const year    = dateObj.getUTCFullYear();

let filename = "log/"+day+"-"+month+"-"+year+".json"
return filename
}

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

fs.writeFileSync(filename, jsonData, 'utf8', (err) => {
    if (err) {
        console.error('Error writing to file', err);
    } else {
        console.log('Data written to file');
    }
});
    

}

export default newError


