function contentParser(content , div) {
  console.log(content)
    const parser = new DOMParser()
    const element = parser.parseFromString(content.content, "text/html")
  
    document.getElementById(div).innerHTML = element.body.innerHTML
}

