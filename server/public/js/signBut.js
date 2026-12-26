function SignBut() {
    cookie = document.cookie
    console.log(cookie)
    if (cookie) {
        document.getElementById("dropdown-content").innerHTML = '<a href="/signout" rel="noopener noreferrer">Sign Out</a>'
    } else {
        document.getElementById("dropdown-content").innerHTML = '<a href="/signin" rel="noopener noreferrer">Sign In</a><a href="/signup" rel="noopener noreferrer">Sign Up</a>'    }   
}