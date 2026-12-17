import { createContext, useState } from "react";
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
import AssistantsPage from "./components/AssistantsPage";
import NotificationsWindow from "./components/notifications";
import Main from "./components/main";
import paths from "./tools/paths";
function NotFound() { return <div className="form-card"><h2>Record not found</h2><Link to="/articles" className="text-link">Back to articles</Link></div> }

export default function App() {
  const [authenticated, setAuthenticated] = useState(false);
  const [token, setToken] = useState("")
  const [articles, setArticles] = useState([]);
  const [user, setUser] = useState({})
  const [notifications, setNotifications] = useState([])
  const [port,setPort] = useState(3000)

//This i will change into a general context controller
  const createNotification = (entry) => {
    setNotifications([...notifications, entry])
  }
  const getArticles = async () => {
    await ArticleController.GetAllArticles(contextController).then(articles => {
      console.log(articles)
      setArticles(articles)
    })
  }
  var contextController = {
    authenticated: authenticated, 
    token: token,
    articles:articles,
    user:user,
    notifications: notifications,
    port:port,
    setPort: setPort,
    createNotification: createNotification,
    getArticles: getArticles,
    paths:paths(port)
  }

  // Keep the session token and user details in shared state for protected screens.
  const connectApi = (email, password) => {
    axios.post(contextController.paths.login, {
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

  const logOut = () => {
    // Clear session state so the route guard returns the user to the login screen.
    setAuthenticated(false)
    setUser([])

    setToken("")
    console.log("Logged out")
  }

  return <Routes>
    <Route path="/" element={authenticated ? <Navigate to="/main" /> : <Login ct = {contextController} onLogin={connectApi} />} />
    {/* Render the application shell only while the user is authenticated. */}
    <Route element={authenticated ? <Shell ct = {contextController} onLogout={logOut} /> : <Navigate to="/" />}>
      <Route path="/articles" element={<Articles ct ={contextController} />} />
      <Route path="/articles/new" element={<ArticleForm ct ={contextController} usecase="new" />} />
      <Route path="/articles/:id/edit" element={<ArticleForm ct ={contextController} usecase="update"  />} />
      <Route path="/users/:update" element={<UsersPage ct ={contextController} />} />
      <Route path="/users/new" element={<NewUserForm  ct ={contextController}/>}  />
      <Route path="/users/:id/edit" element={<EditUserForm ct ={contextController} />}  />
      <Route path="assistants" element={<AssistantsPage ct ={contextController} />}  />
      <Route path="log" element={<NotificationsWindow ct={contextController} />} />
      <Route path="/main" element={<Main ct={contextController} />} />


    </Route>
    <Route path="*" element={<Navigate to={authenticated ? "/articles" : "/"} />} />
  </Routes>;

}