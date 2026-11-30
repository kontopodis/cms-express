const escapeHTML = (html) =>{

let escapeStr = html.replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;')
  
  return escapeStr
}

export default escapeHTML