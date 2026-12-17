import articleDB from "../data-access/index.js"
import makeUpdateArticle from "./updateArticle.js"
import makeAddArticle from "./addArticle.js"
import makeDeleteArticle from "./deleteArticle.js"
import makeGetAllArticles from "./getAllArticles.js"
import makeGetArticleById from "./getArticleById.js"

// Build each article operation with the shared database adapter.
const addArticle = makeAddArticle(articleDB)
const updateArticle = makeUpdateArticle(articleDB)
const deleteArticle = makeDeleteArticle(articleDB)
const getAllArticles = makeGetAllArticles(articleDB)
const getArticleById = makeGetArticleById(articleDB)

// Provide a frozen service object for consumers that prefer a grouped API.
const articleService = Object.freeze({
    addArticle,
    deleteArticle,
    updateArticle,
    getAllArticles,
    getArticleById,
})

// Also expose each use case as a named export for direct imports.
export{
    addArticle,
    deleteArticle,
    updateArticle,
    getAllArticles,
    getArticleById,
}
export default articleService