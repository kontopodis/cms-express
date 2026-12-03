const root = "http://localhost:3000" // <-- Remember to change this
const articles = root + "/admin/articles"
const article = root + "/admin/article"
const user = root + "/admin/user"
const users = root + "/admin/users"

const paths = Object.freeze({
    root,
    articles,
    article,
    user,
    users
})

export default paths