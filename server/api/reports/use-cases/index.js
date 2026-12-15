
import makeGetCacheReport from "./getCacheReport.js";
import makeGetErrorLogs from "./getErrorLog.js";

const getCacheReport = makeGetCacheReport()
const getErrorLogReport = makeGetErrorLogs() 

const reportService = Object.freeze({
    getCacheReport,
    getErrorLogReport
})

export default reportService