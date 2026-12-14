import PageHeading from "./pageHeading"
import { Link } from "react-router-dom"
import { Plus } from "lucide-react"
import axios from "axios"
import { useState } from "react"
const Main = ({ ct }) => {
const [cacheReport,setCacheReport] = useState([{
    token:"None",
    user:{
        id:"",
        username: "",
        lastLogin:""
    }
}])

const [logsReport,setLogsReport] = useState("false")

if(cacheReport.length === 1 ){

    axios.defaults.headers = { token: ct.token }
    axios.get(ct.paths.cache)
    .then((res)=>{
        setCacheReport(res.data)
        console.log(res)
    })
    .catch((err)=>{
        setCacheReport([{"error":err}])
        console.log(err)
    })
}

if(logsReport.length === "false" ){

    axios.defaults.headers = { token: ct.token }
    axios.get(ct.paths.logs)
    .then((res)=>{
        setLogsReport(res.data)
        console.log(res)
    })
    .catch((err)=>{
        setLogsReport([{"error":err}])
        console.log(err)
    })
}

    return <><PageHeading title="Administration Page" subtitle="View reports below..." action={<Link className="button primary" to="/main"><Plus size={17} /> Refresh </Link>} />
  
          <fieldset className="log">
            <legend>User Tokens</legend>
            {cacheReport.map((row, index) => <div>{index} - {row.user.username} - {row.user.email} - {row.user.lastLogin}<br /></div>)}
        </fieldset>

    </>
}

export default Main