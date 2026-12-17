/** Encodes HTML-significant characters so text can be stored or rendered safely. */
const escape = (html) =>{
    let res = html.replaceAll("&" , "&amp;")
        .replaceAll("<" , "&lt;")
        .replaceAll(">" , "&gt;")
        .replaceAll("'" , "&#39;")
        .replaceAll('"' , "&quot;")

  return res
}

/** Decodes the character entities produced by escape. */
const unescape = (html) =>{
  
 let unescaped =  html.replaceAll("&lt;" , "<")
      .replaceAll("&gt;" , ">")
      .replaceAll("&#39;" , "'")
      .replaceAll("&quot;" , '"')
      .replaceAll("&amp;" , "&")
  

  return unescaped
}

const esHTML = Object.freeze({
    escape,
    unescape
})


export default esHTML
