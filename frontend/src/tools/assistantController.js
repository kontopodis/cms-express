import ollama from "ollama"
import ArticleController from "./articleController"
import axios from "axios"

const randomArticles = async (token, selectedModel) =>{
    console.log("Random Articles CLicked")

const title = await ollama.chat({
  model: selectedModel,
  messages: [{ role: 'user', content: 'Give me a random title for an article. Dont give any HTML tags or any thinking. Just give back the title as a response of yours' }],
})
console.log(title.message.content)

const content = await ollama.chat({
  model: selectedModel,
  messages: [{ role: 'user', content: `Write an Article with title ${title.message.content}. Don't give back the title in your response only the content of the article. The article must be written in HTML format for saving purposes but don't give the <html>, <head> and <body> tags because your response is going to be included in the <body>` }],
})
console.log(content.message.content)

return await ArticleController.AddArticle(token,title.message.content, content.message.content, "img/url")
}


const createBitcoinReport = (token, articleId) =>{
axios.get("https://decrypt.co/price/solana").then((res)=>{
    console.log(res.data)
})
}

const AssistantController = Object.freeze({
    randomArticles,
    createBitcoinReport
})

export default AssistantController