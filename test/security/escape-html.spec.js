import { expect } from "chai";
import esHTML from "../../server/modules/escapeHTML.js";

describe("escapeHTML function Test",()=>{
    it("Escaped &",()=>{
       const es = esHTML.escape("&")
       expect(es).to.be.equal("&amp;")
    })

    it("Escaped <html>",()=>{
         const es = esHTML.escape("<html>")
       expect(es).to.be.equal("&lt;html&gt;")
    })

        it("UnEscaped <html>",()=>{
         const es = esHTML.unescape("&lt;html&gt;")
       expect(es).to.be.equal("<html>")
    })
})

