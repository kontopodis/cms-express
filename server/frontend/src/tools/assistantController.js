import ollama from "ollama"
import ArticleController from "./articleController"
import axios from "axios"

/** Generates an article title and then its HTML body with the selected Ollama model. */
const randomArticles = async (ct, selectedModel) =>{
    console.log("Random Articles CLicked")

// Generate the title first so the subsequent content request can use it as context.
const title = await ollama.chat({
  model: selectedModel,
  messages: [{ role: 'user', content: 'Give me a random title for an article. Dont give any HTML tags or any thinking. Just give back the title as a response of yours' }],
})
console.log(title.message.content)

const content = await ollama.chat({
  model: selectedModel,
  messages: [{ role: 'user', content: `Write an Article with title ${title.message.content}. The article must be between 1000 to 1500 words. Don't give back the title in your response only the content of the article. The article must be written in HTML format for saving purposes but don't give the <html>, <head> and <body> tags because your response is going to be included in the <body>` }],
})
console.log(content.message.content)

return await ArticleController.AddArticle(ct,title.message.content, content.message.content, "img/url")
}

const askAgent = (text) => {

}
const AssistantController = Object.freeze({
    randomArticles,
    askAgent
})

export default AssistantController