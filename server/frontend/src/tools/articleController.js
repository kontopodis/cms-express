import axios from "axios"

/** API helpers for article reads and mutations used by frontend components. */
const GetAllArticles = async (ct) => {
  return await axios.get(ct.paths.articles).then((res) => {
    // The existing API response is parsed from Axios' underlying XHR response text.
    const articles = JSON.parse(res.request.response)
    return (articles)

  })
}
const GetArticleById = () => {
  // TODO if needed 
}

const AddArticle = async (ct, title, content, imgurl) => {
  const article = {

    title: title,
    content: content,
    imageUrl: imgurl,
  }
  // Attach the signed-in user's token to article mutations.
  axios.defaults.headers = { token: ct.token }
  return await axios.post(ct.paths.article, article
  ).then((res) => {
    return res
  })

}
const UpdateArticle = async (ct, existing) => {

  axios.defaults.headers = { token: ct.token }
  return await axios.patch(ct.paths.article, existing
  ).then((res) => {
    return res

  }).catch((err) => {
    return err

  })
}
const DeleteArticle = async (ct, id) => {
  axios.defaults.headers = { token: ct.token }
  const body = { id: id }

  return await axios.delete(ct.paths.article, { data: body })
    .then((response) => {
      return response
    }).catch((err) => {
      return err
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