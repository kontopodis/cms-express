import { useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import PageHeading from "./pageHeading";
import ArticleController from "../tools/articleController";

function ArticleForm({ ct , usecase}) {
  const { id } = useParams(), navigate = useNavigate();
  // An ID in the route selects an article already loaded into shared state.
  const existing = ct.articles.find(a => a.id === id);
  const [title, setTitle] = useState(existing?.title || "");
  const [body, setBody] = useState(existing?.content);

  const newArticle = () => {
      console.log("Creating aRTICLE")
    ArticleController.AddArticle(ct, title, body, "img/url").then((res) => {
      ct.createNotification("Creating Article " + res.statusText)
      ct.getArticles()
    })
  }

  const updateArticle = () => {
   
    existing.content = body
    existing.title = title
    ArticleController.UpdateArticle(ct, existing).then((res) => {
      ct.createNotification("Updating Article " + id + " " + res.statusText)
      console.log(res)
      ct.getArticles()
    })
  }
  function submit(e) {
    e.preventDefault();
    if (title === "" || body === "") { } else {
      // The form mode determines whether to create a new record or update the selected one.
      if (usecase == "new") { newArticle() }
      else if (usecase == "update") { updateArticle() }
      navigate("/articles");
    }

  }
  if (id && !existing) return <NotFound />;
  return <><PageHeading title={id ? "Edit article" : "Add article"} subtitle="Fill in the details below." />
    <form className="form-card" onSubmit={submit}>
      <label>id: <input type="text" value={id} disabled="true" /></label>
      <label>Article title<input value={title} onChange={e => setTitle(e.target.value)} placeholder="Enter article title" required /></label>
      <label>Content<textarea rows="9" value={body} onChange={e => setBody(e.target.value)} placeholder="Write your article content..." /></label>
      <div className="form-actions"><Link className="button secondary" to="/articles">Cancel</Link><button className="button primary">{id ? "Save changes" : "Create article"}</button></div>
    </form>
  </>;
}

export default ArticleForm