import axios from "axios"
import paths from "./paths"
const GetAllArticles = async () =>{
        return await axios.get(paths.articles).then((res) => {
            const articles = JSON.parse(res.request.response)
            
      return (articles)

    })
}
const GetArticleById = () =>{
    // TODO if needed 
    }

const AddArticle = async (token, title, content, imgurl) =>{
        const article = {

      title: title,
      content: content,
      imageUrl: imgurl,
    }
    axios.defaults.headers = { token: token }
   return await  axios.post(paths.article, article
    ).then((res) => {
      return res
    })

}
const UpdateArticle = async (token, existing) =>{

    axios.defaults.headers = { token: token }
    return await axios.patch(paths.article, existing
    ).then((res) => {

    }).catch((err) => {
      console.log("Patch problem")
      console.log(err)

    })
}
const DeleteArticle = async (token, id) =>{
     axios.defaults.headers = { token: token }
    const body = { id: id }
    
    return await axios.delete(paths.article, { data: body })
      .then((response) => {        
        return response
      }).catch((err) => {
        console.log(err)
      })
}

const ArticleController = Object.freeze({
    GetAllArticles,
    GetArticleById,
    AddArticle,
    UpdateArticle,
    DeleteArticle
})

export default ArticleController