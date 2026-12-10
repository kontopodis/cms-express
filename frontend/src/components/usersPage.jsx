import { Link,useParams, useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";
import PageHeading from "./pageHeading";
import axios from "axios";
import { useState,useEffect
 } from "react";
import UserController from "../tools/userController";
import capitalizeFirstLetter from "../tools/capitaliseFirstLetter";
function UsersPage({ user, token, createNotification }) {
const [users,setUsers] = useState([])
//const [role, setRole] = useState(capitalizeFirstLetter(existing?.role) || "Reader");
const navigate = useNavigate()
  console.log("Users Page")

  let {update} = useParams()

  useEffect(()=>{
      if (update === "true"){
 // can be better made
 // good for now but i have to make it better next time
   UserController.GetUsers(token).then((res)=>{
      setUsers(res)
      navigate("/users/false")
   
    })
  }
  },[update])

  
  const deleteUser = async (email)=>{ 
    await axios.delete("http://localhost:3000/admin/user",{data:{email:email}}).then((res)=>{
      createNotification("Deleting User " +email+" "+ res.statusText)

  }
    )
  }

  return <><PageHeading title="Users" subtitle="Manage people and their access." action={<Link className="button primary" to="/users/new"><Plus size={17} /> Add user</Link>} />
    <div className="table-card"><table><thead><tr><th>Username</th><th>Email</th><th>Role</th><th></th></tr></thead><tbody>
    {            users.map((u) =>{ 
      return (<tr key={u.id}>
        <td><b>{u.username}</b></td>
        <td>{u.email}</td>
        <td><form className="form-card">
  <select value={capitalizeFirstLetter(u.role)} onChange={async (e) => {
          await UserController.UpdateRole(token,u.email,e.target.value).then((res)=>{
        createNotification("Update Role " +u.email+" "+ res.statusText)
        navigate("/users/true")
      })
  }}>
    <option>Admin</option><option>Moderator</option><option>Reader</option></select></form></td>
    
        <td><Link className="text-link" to={`/users/true`}  onClick={()=>{deleteUser(u.email)}}>Delete</Link></td>

        </tr>)})}
    </tbody></table></div>
  </>;
}

export default UsersPage