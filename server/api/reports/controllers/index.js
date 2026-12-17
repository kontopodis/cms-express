import reportService from "../use-cases/index.js"
import makeGetCacheReport from "./getCacheReport.js"
import makeGetLogReport from "./getErrorLogReport.js"

// Compose report handlers with their corresponding report service functions.
const getCacheReport = makeGetCacheReport(reportService.getCacheReport)
const getLogReport = makeGetLogReport(reportService.getErrorLogReport)

const reportController = Object.freeze({
    getCacheReport,
    getLogReport
})

export default reportController