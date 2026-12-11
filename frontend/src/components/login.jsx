import { useState } from "react";
import { useNavigate } from "react-router-dom";

function Login({ ct, onLogin }) {
  const [email, setEmail] = useState("admin@gmail.com");
  const [password, setPassword] = useState("1A_qwerty");
  const navigate = useNavigate();
  function submit(e) { e.preventDefault(); onLogin(email, password); navigate("/articles"); }
  return <main className="login-page"><form className="login-card" onSubmit={submit}>
    <div className="brand-mark">A</div><p className="eyebrow">WELCOME BACK</p><h1>Sign in to your account</h1>
    <p className="muted">Use your credentials to access the admin panel.</p>
    <label>Port<input type="text" value={ct.port} onChange={e => ct.setPort(e.target.value)} required /></label>
    <label>Email address<input type="email" value={email} onChange={e => setEmail(e.target.value)} required /></label>
    <label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} required /></label>
    <button className="button primary full">Sign in</button>
    <p className="hint">Demo only — connect your authentication API before production.</p>
  </form></main>;
}

export default Login