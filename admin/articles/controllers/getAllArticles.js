import esHTML from "../../../modules/escapeHTML.js"
import ErrorLog from "../../../modules/errorLog/errorLog.js";
const makeFindAllArticles = (getAllArticles) => {
  return async function findAllArticles (httpRequest){
    const articles = await getAllArticles()
    articles.forEach((article)=>{
article.content = esHTML.unescape(article.content)

    })
    
    return {
      statusCode: 201,
      body: articles,
    };
  }
};

export default  makeFindAllArticles;
