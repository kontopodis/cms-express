import { useState } from "react";
import { Routes, Route, Navigate, Link } from "react-router-dom";
import axios from "axios"
import Login from "./components/login"
import Shell from "./components/shell";
import Articles from "./components/articles";
import ArticleForm from "./components/articleForm";
import UsersPage from "./components/usersPage";
import NewUserForm from "./components/newUserForm";
import EditUserForm from "./components/editUserForm";
import ArticleController from "./tools/articleController";
import UserController from "./tools/userController";
import AssistantsPage from "./components/AssistantsPage";
function NotFound() { return <div className="form-card"><h2>Record not found</h2><Link to="/articles" className="text-link">Back to articles</Link></div> }

export default function App() {
  const [authenticated, setAuthenticated] = useState(false);
  const [token, setToken] = useState("")
  const [articles, setArticles] = useState([]);
  const [email,setEmail] = useState("")
  const [user,setUser] = useState({})

  const getArticles = async () => {  
    await ArticleController.GetAllArticles().then(articles =>{
      console.log(articles)
      setArticles(articles)
    })    
  }



  const connectApi = (email, password) => {
    setEmail(email)
    axios.post("http://localhost:3000/admin/login", {
      password: password,
      email: email,
    }).then((r) => {
      console.log(r)
      setToken(r.data.token)
      setUser(r.data.user)
      getArticles().then(() => {
        console.log("got Articles")
      })
      setAuthenticated(true)
    }).catch((err) => {
      console.log(err)
    })

  }

const logOut= ()=>{
setAuthenticated(false)
setUser([])

setToken("")
console.log("Logged out")
}

  return <Routes>
    <Route path="/" element={authenticated ? <Navigate to="/articles" /> : <Login onLogin={connectApi} />} />
    <Route element={authenticated ? <Shell onLogout={logOut} user={user}/> : <Navigate to="/" />}>
      <Route path="/articles" element={<Articles articles={articles} token={token} getArticles={getArticles} />} />
      <Route path="/articles/new" element={<ArticleForm articles={articles} token={token} getArticles={getArticles} usecase="new" />} />
      <Route path="/articles/:id/edit" element={<ArticleForm articles={articles} token={token} getArticles={getArticles} usecase="update" />} />
      <Route path="/users/:update" element={<UsersPage user={user} token={token}  />} />
      <Route path="/users/new" element={<NewUserForm  />} />
      <Route path="/users/:id/edit" element={<EditUserForm token={token} user={user}/>} />
      <Route path="assistants" element={<AssistantsPage token={token}/>}/>
    </Route>
    <Route path="*" element={<Navigate to={authenticated ? "/articles" : "/"} />} />
  </Routes>;
}