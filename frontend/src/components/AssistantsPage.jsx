import PageHeading from "./pageHeading"
import ollama from 'ollama'
import axios from "axios"
import { useState } from "react"
import ArticleController from "../tools/articleController"
import AssistantController from "../tools/assistantController"
const AssistantsPage = ({ token, createNotification }) => {
    const [models, setModels] = useState([])
    const [selectedModel, setSelectedModel] = useState("")
    const [question, setQuestion] = useState("")
    const [responses, setResponses] = useState([])


    if (models.length === 0) {
        axios.defaults.headers = {}
        axios.get("http://localhost:11434/api/tags").then((res) => {
            console.log(res.data.models)
            setModels(res.data.models)
        })
    }

    const randomArticles = () => {
        createNotification("Creating a random Article")
        AssistantController.randomArticles(token, selectedModel).then((res) => {
            createNotification("Completed a random Article")
        })
    }

    const createBitcoinReport = () => {
        AssistantController.createBitcoinReport(token, "")
    }

    const changeRadioSelectedItem = (e) => {

        setSelectedModel(e.target.value)
    }
    const askAgent = (e) => {
        e.preventDefault()

        AssistantController.askAgent(e.target.value)
        setQuestion("")
    }

    return <>
        <PageHeading title={"Assistants"} subtitle={"Where AI becomes a great help"} />
        <fieldset>
            <legend>Models</legend>
            {models.map((model) => {
                return <><input key={model.name} type="radio" value={model.name} name="models" onChange={(e) => { changeRadioSelectedItem(e) }} /> <label>{model.name}</label> <br />
                </>
            })}
        </fieldset>
        <table><tr><td>
            {responses.map((r) => {

            })}
        </td><td><form className="form-card" onSubmit={askAgent}>
            <input type="textfield" placeholder="Ask the agent" onChange={e => { setQuestion(e.target.value) }} value={question}></input>
            <button>Ask</button>
        </form></td></tr></table>

        <div className="table-card">
            <table>
                <thead><tr>
                    <th>Description</th>
                    <th>Action</th>
                </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>Random Articles</td><td></td><td><button onClick={randomArticles}>Create</button></td>

                    </tr>
                    <tr>
                        <td>Bitcoin Report</td><td><input type="text" placeholder="The id of the Bitcoin Article" /></td><td><button onClick={createBitcoinReport}>Create Report</button></td>
                    </tr>
                </tbody>
            </table>
        </div>
    </>

}

export default AssistantsPage