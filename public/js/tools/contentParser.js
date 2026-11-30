function contentParser(content , div) {
    console.log("entered" , content , div)
    const parser = new DOMParser()
    const element = parser.parseFromString(content, "text/html")
    console.log(element)
    document.getElementById(div).innerHTML = element.body.innerHTML
}

