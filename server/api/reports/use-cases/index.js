
import makeGetCacheReport from "./getCacheReport.js";
import makeGetErrorLogs from "./getErrorLog.js";

// Instantiate report providers and expose them through one frozen service object.
const getCacheReport = makeGetCacheReport()
const getErrorLogReport = makeGetErrorLogs() 

const reportService = Object.freeze({
    getCacheReport,
    getErrorLogReport
})

export default reportService