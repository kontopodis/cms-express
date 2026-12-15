import ErrorLog from "../../../modules/errorLog/errorLog.js"
const makeGetErrorLogs = () =>{
    const getErrorLog = () =>{
        return ErrorLog.getLogs()
    }
    return getErrorLog
}

export default makeGetErrorLogs