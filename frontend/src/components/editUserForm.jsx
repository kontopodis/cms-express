import { useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import PageHeading from "./pageHeading";
import UserController from "../tools/userController";
import capitalizeFirstLetter from "../tools/capitaliseFirstLetter";
function EditUserForm({user, token}) {
  const { id } = useParams(), navigate = useNavigate(), existing = user;
  const [name, setName] = useState(existing?.username || "");
  const [email, setEmail] = useState(existing?.email || "");
  const [password, setPassword] = useState(existing?.password || "");

    console.log("Existing: ",existing)
  return <><PageHeading title="Edit user" subtitle="Set up a user's profile and permissions." />
<form className="form-card">
  <label>Username<input value={name} onChange={e => setName(e.target.value)} required placeholder="e.g. Taylor Smith" /></label>
  <div className="form-actions"><button className="button primary" onClick={async (e)=>{
      e.preventDefault()

      await UserController.UpdateUserName(token,email,name).then((res)=>{
        console.log(res)
       
        navigate("/users/true")
      })
  }}
  >Save changes</button></div>
</form>
<form className="form-card">
  <label>Email address<input type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="name@example.com" /></label>
  <div className="form-actions"><button className="button primary"onClick={async (e)=>{
      e.preventDefault()
   
      await UserController.UpdateEmail(token,existing.email,email).then((res)=>{
        console.log(res)
       
        navigate("/users/true")
      })
  }}>Save changes</button></div>
</form>
<form className="form-card"><label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} />
</label>
 <div className="form-actions"><button className="button primary"onClick={async (e)=>{
      e.preventDefault()

      await UserController.UpdatePassword(token,email,password).then((res)=>{
        console.log(res)
      
        navigate("/users/true")
      })
  }}>Save changes</button></div>
</form>      

  <Link className="button secondary" to="/users/true">Cancel</Link>      
      

  </>;
}

export default EditUserForm