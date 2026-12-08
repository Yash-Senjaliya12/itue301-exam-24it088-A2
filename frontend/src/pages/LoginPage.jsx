import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api';

export default function LoginPage() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const change = e => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      if (mode === 'register') {
        await apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(form) });
      }
      await login(form.email, form.password);
      navigate('/book');
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }
  return <main className="auth-wrap">
    <form className="panel auth-panel" onSubmit={submit}>
      <p className="eyebrow">MEDISLOT CLINIC</p><h1>{mode === 'login' ? 'Welcome back' : 'Create patient account'}</h1>
      {mode === 'register' && <>
        <label>Full name<input name="name" value={form.name} onChange={change} required /></label>
        <label>Phone (10 digits)<input name="phone" value={form.phone} onChange={change} pattern="[0-9]{10}" required /></label>
      </>}
      <label>Email<input type="email" name="email" value={form.email} onChange={change} required /></label>
      <label>Password<input type="password" name="password" value={form.password} onChange={change} minLength="8" required /></label>
      {error && <p className="error">{error}</p>}
      <button disabled={loading}>{loading ? 'Please wait…' : mode === 'login' ? 'Login' : 'Register and login'}</button>
      <p className="muted">{mode === 'login' ? 'New patient?' : 'Already registered?'} <button type="button" className="text-button" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>{mode === 'login' ? 'Create account' : 'Login'}</button></p>
      <p className="muted small">Doctor demo: doctor@medislot.test / Doctor@123</p>
    </form>
  </main>;
}
