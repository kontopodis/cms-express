import express from "express"
const pugRouter = express.Router();
import { findArticleById, getAllArticles } from "../server/api/articles/controllers/index.js";
import esHTML from "../server/modules/escapeHTML.js";
pugRouter.get("/post", async (req, res) => {
    const response = await findArticleById(req);

    let article = response.body
    

    let es_content = esHTML.unescape(article.content)

    article.content = es_content

    res.render("article", article);
});
pugRouter.get("/blog", async (req, res) => {
    const articles = await getAllArticles();
    
    res.render("articles", { articles: articles.body });
});
pugRouter.get("/", function (req, res) {
    res.render("homepage");
});
pugRouter.get("/signin", function (req, res) {
    res.render("login");
});

pugRouter.get("/about",(req,res)=>{
    res.render("about")
})
export default pugRouter;
