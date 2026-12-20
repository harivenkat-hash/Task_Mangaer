import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../services/api';
import ErrorMessage from './ErrorMessage';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validate = ({ name, email, password, confirm }) => {
  if (!name.trim() || !email.trim() || !password || !confirm) return 'All fields are required';
  if (!EMAIL_RE.test(email.trim())) return 'Enter a valid email address';
  if (password.length < 8) return 'Password must be at least 8 characters';
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) return 'Password must contain a letter and a number';
  if (password !== confirm) return 'Passwords do not match';
  return '';
};

export default function RegisterForm() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const problem = validate(form);
    if (problem) return setError(problem);
    setError('');
    setBusy(true);
    try {
      await register(form.name.trim(), form.email.trim(), form.password);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="card form" onSubmit={submit} noValidate>
      <h2>Create your account</h2>
      <ErrorMessage message={error} />
      <label>Full name<input value={form.name} onChange={set('name')} autoComplete="name" /></label>
      <label>Email<input type="email" value={form.email} onChange={set('email')} autoComplete="email" /></label>
      <label>Password
        <input type="password" value={form.password} onChange={set('password')} autoComplete="new-password" />
        <span className="small muted">At least 8 characters, with a letter and a number</span>
      </label>
      <label>Confirm password<input type="password" value={form.confirm} onChange={set('confirm')} autoComplete="new-password" /></label>
      <button className="btn btn-primary" disabled={busy}>{busy ? 'Creating…' : 'Register'}</button>
      <p className="small muted">Already registered? <Link to="/login">Login</Link></p>
    </form>
  );
}
