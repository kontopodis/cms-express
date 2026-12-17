import Id from "./id.js"
import Pass from "./password.js"
import Email from "./email.js"

// Expose shared ID and input-validation utilities to domain factories.
const modules = Object.freeze({
    isValidId: (id)=>Id.isValid(id),
    isValidEmail:(email)=> Email(email),
    isValidPassword:(password)=>Pass.isValid(password),
    createId: ()=> Id.createId()
})

export default modules