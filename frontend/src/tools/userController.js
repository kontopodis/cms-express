import axios from "axios"
import paths from "./paths"
const AddUser = async (payload) =>{
        return await axios.post(paths.user, payload).then((res)=>{ 
      return res
    })
}
const UpdateUserName = async (token, email, name) => {
          axios.defaults.headers = { token: token }
      return await axios.patch(paths.user, {email:email, case: "username", value:name}).then((res)=>{
        return res
})
}

const UpdatePassword = async (token, email, password) => {
          axios.defaults.headers = { token: token }
      return await axios.patch(paths.user, {email:email, case: "password", value:password}).then((res)=>{
        return res
})
}
const UpdateEmail = async (token, email, value) => {
              axios.defaults.headers = { token: token }
      return await axios.patch(paths.user, {email:email, case: "email", value:value}).then((res)=>{
        return res
})
}
const UpdateRole = async (token, email, role) => {
              axios.defaults.headers = { token: token }
      return await axios.patch(paths.user, {email:email, case: "to"+role, value:role}).then((res)=>{
        return res
})
}
const DeleteUser = () =>{}
const GetUsers = async (token) => {
    axios.defaults.headers = { token: token }
    return await axios.get(paths.users).then((res) => {
      console.log(JSON.parse(res.request.response))
      return(JSON.parse(res.request.response))
    })
}

const UserController = Object.freeze({
    AddUser,
    UpdateUserName,
    UpdatePassword,
    UpdateEmail,
    UpdateRole,
    DeleteUser,
    GetUsers,
})

export default UserController