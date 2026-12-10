import { useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Search } from "lucide-react";
import PageHeading from "./pageHeading";
import ArticleController from "../tools/articleController";
function Articles({ articles, token, getArticles, createNotification }) {
  const [query, setQuery] = useState("");
  var filtered = []
  if (!articles){}else{
   filtered = articles.filter((a) => { return (a.title.toLowerCase().includes(query.toLowerCase())) });
}
  const deleteArticle = (id) => {
    
    ArticleController.DeleteArticle(token,id).then((res)=>{
      createNotification("- Deleting Article " + id + " " + res.statusText)
    getArticles()
    })

  }
  return <><PageHeading title="Articles" subtitle="Create, edit and manage your content." action={<Link className="button primary" to="/articles/new"><Plus size={17} /> Add article</Link>} />
    <div className="toolbar"><div className="search"><Search size={17} /><input placeholder="Search articles..." value={query} onChange={e => setQuery(e.target.value)} /></div><span className="muted">{filtered.length} articles</span></div>
    <div className="table-card"><table><thead><tr><th>Title</th><th>Author</th><th></th></tr></thead><tbody>
      {filtered.map(a => <tr key={a.id}><td><b>{a.title}</b><small>Updated recently</small></td><td>{a.authorId}</td><td><Link className="text-link" to={`/articles/${a.id}/edit`}>Edit</Link></td><td><Link className="text-link" onClick={() => { deleteArticle(a.id) }}>Delete</Link></td></tr>)}
      {!filtered.length && <tr><td colSpan="5" className="empty">No articles found.</td></tr>}
    </tbody></table></div>
  </>;
}

export default Articles