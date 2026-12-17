import NodeCache from  "node-cache" 
// Expire cached user sessions after one hour and check for expired entries hourly.
const userCache = new NodeCache( { stdTTL: 60*60, checkperiod: 60*60 } );
export default userCache