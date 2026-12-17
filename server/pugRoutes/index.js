import express from "express"
import login from "../api/login.js";
const pugRouter = express.Router();
import { findArticleById, getAllArticles } from "../api/articles/controller/index.js";
import esHTML from "../modules/escapeHTML.js";
pugRouter.get("/post", async (req, res) => {
    const response = await findArticleById(req);

    let article = response.body
    

    // Restore escaped article markup for the server-rendered article template.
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

pugRouter.post("/check",async (req,res)=>{
  const response = await login(req)  
  if(response.statusCode === 200){
    res.cookie("token",response.body.token)
    res.redirect("/")
  }else{
    res.send(response)
  }
})
export default pugRouter;
