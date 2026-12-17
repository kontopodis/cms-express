/** Parses article HTML and inserts its body markup into the element with the given ID. */
function contentParser(content , div) {
 
    const parser = new DOMParser()
    const element = parser.parseFromString(content.content, "text/html")
  
    document.getElementById(div).innerHTML = element.body.innerHTML
}

