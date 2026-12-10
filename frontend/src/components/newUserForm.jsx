import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import PageHeading from "./pageHeading";
import UserController from "../tools/userController";
function NewUserForm({ createNotification }) {

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("Editor");
  const navigate = useNavigate();

  function submit(e) { e.preventDefault(); 
    const user = { username: name, email: email, password: password }; 
    UserController.AddUser(user).then((res)=>{
      createNotification("Add User " + res.statusText)
  navigate("/users/true")
    })
    
    navigate("/users/true"); }  
  return <><PageHeading title={"Add user"} subtitle="Set up a user profile and permissions." />
    <form className="form-card" onSubmit={submit}>
      <label>Username<input value={name} onChange={e => setName(e.target.value)} required placeholder="e.g. Agnostos X" /></label>
      <label>Email address<input type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="onomataki@paradeigma.gr" /></label>
      <label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} /></label>
      <div className="form-actions"><Link className="button secondary" to="/users/true">Cancel</Link><button className="button primary">{"Create user"}</button></div>
    </form>
  </>;
}

export default NewUserForm