
/** Builds the frontend's API URLs from the currently selected local server port. */
const paths =(port=3000)=>{
const root = "http://localhost:" + port// <-- Remember to change this
const articles = root + "/api/articles"
const article = root +  "/api/article"
const user = root +  "/api/user"
const users = root + "/api/users"
const login = root + "/api/login"
const cache = root + "/api/cache"
const logs = root + "/api/logs"
    return Object.freeze({ 
    root,
    articles,
    article,
    user,
    users,
    login,
    cache,
    logs
})
}


export default paths