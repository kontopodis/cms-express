
const paths =(port=3000)=>{
const root = "http://localhost:" + port// <-- Remember to change this
const articles = root + "/admin/articles"
const article = root +  "/admin/article"
const user = root +  "/admin/user"
const users = root + "/admin/users"
const login = root + "/admin/login"
    return Object.freeze({ 
    root,
    articles,
    article,
    user,
    users,
    login
})
}


export default paths