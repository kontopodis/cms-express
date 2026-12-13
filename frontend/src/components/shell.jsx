import { useState } from "react";
import { NavLink, Outlet, Link } from "react-router-dom";
import { FileText, Users, LogOut, Menu } from "lucide-react";
import capitalizeFirstLetter from "../tools/capitaliseFirstLetter";
import NotificationsWindow from "./notifications";


function Shell({ onLogout , ct}) {
  const [mobileOpen, setMobileOpen] = useState(false);

const user = ct.user
console.log(user.role)
  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen ? "open" : ""}`}>
      <div className="brand"><span className="brand-mark small">A</span><span>Admin<span className="brand-light">Panel</span></span></div>
      <div className="nav-caption">WORKSPACE</div>
      <nav>
        <NavLink to="/main" onClick={() => setMobileOpen(false)}><Users size={18} />Main</NavLink>
        <NavLink to="/articles" onClick={() => setMobileOpen(false)}><FileText size={18} /> Articles</NavLink>
        <NavLink to="/users/true" onClick={() => setMobileOpen(false)}><Users size={18} /> Users</NavLink>
        <NavLink to="/assistants" onClick={() => setMobileOpen(false)}><Users size={18} /> AI Assistants</NavLink>
        <NavLink to="/log" onClick={() => setMobileOpen(false)}><Users size={18} />Session Log</NavLink>
        
        
        
      </nav>
      <button className="logout" onClick={onLogout}><LogOut size={18} /> Sign out</button>
    </aside>
    <section className="main-area">
      <header className="topbar">
        <button className="icon-button mobile-menu" onClick={() => setMobileOpen(!mobileOpen)}><Menu /></button>
        <div className="breadcrumb">Workspace <span>/</span> Administration</div>
        <div className="profile">
          <div className="avatar">AD</div>
          <Link className="text-link" to={`/users/${user.id}/edit`}><div><b>{user.username}</b><small>{capitalizeFirstLetter(user.role)}</small></div></Link>
        </div>
      </header>
      <main className="content">
        <Outlet />
        
        </main>
      
    </section>
  </div>;
}

export default Shell