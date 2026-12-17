import axios from "axios"

/** API helpers for user registration, profile/role updates, and listing. */
const AddUser = async (ct, payload) =>{
        return await axios.post(ct.paths.user, payload).then((res)=>{ 
      return res
    })
}
const UpdateUserName = async (ct, email, name) => {
          axios.defaults.headers = { token: ct.token }
      return await axios.patch(ct.paths.user, {email:email, case: "username", value:name}).then((res)=>{
        return res
})
}

const UpdatePassword = async (ct, email, password) => {
          axios.defaults.headers = { token: ct.token }
      return await axios.patch(ct.paths.user, {email:email, case: "password", value:password}).then((res)=>{
        return res
})
}
const UpdateEmail = async (ct, email, value) => {
              axios.defaults.headers = { token: ct.token }
      return await axios.patch(ct.paths.user, {email:email, case: "email", value:value}).then((res)=>{
        return res
})
}
const UpdateRole = async (ct, email, role) => {
              axios.defaults.headers = { token: ct.token }
      return await axios.patch(ct.paths.user, {email:email, case: "to"+role, value:role}).then((res)=>{
        return res
})
}
const DeleteUser = () =>{}
const GetUsers = async (ct) => {
  // User listing is protected, so include the current session token.
    axios.defaults.headers = { token: ct.token }
    return await axios.get(ct.paths.users).then((res) => {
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