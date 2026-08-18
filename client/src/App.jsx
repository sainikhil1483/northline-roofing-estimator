import { useState } from 'react';
import Estimator from './components/Estimator.jsx';
import Admin from './components/Admin.jsx';
import { api } from './api.js';
function Login({ onSuccess }) { const [form, setForm] = useState({ username: '', password: '' }); const [error, setError] = useState(''); return <main className="card"><p className="eyebrow">Northline owner workspace</p><h1>Sign in</h1><form onSubmit={async event => { event.preventDefault(); try { await api.login(form); onSuccess(); } catch (reason) { setError(reason.message); } }}><label>Username<input value={form.username} onChange={event => setForm({ ...form, username: event.target.value })} /></label><label>Password<input type="password" value={form.password} onChange={event => setForm({ ...form, password: event.target.value })} /></label>{error && <p className="error">{error}</p>}<button>Sign in</button></form></main>; }
export default function App() { const [admin, setAdmin] = useState(location.pathname.startsWith('/admin')); if (!location.pathname.startsWith('/admin')) return <Estimator />; return admin === 'active' ? <Admin onLogout={() => setAdmin(true)} /> : <Login onSuccess={() => setAdmin('active')} />; }
