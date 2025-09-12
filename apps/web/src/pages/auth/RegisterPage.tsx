import { useState, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', grade: 12, stream: 'natural', school: '', region: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault(); setError(''); setLoading(true);
    try { await register(form); navigate('/dashboard'); }
    catch (err: any) { setError(err.response?.data?.error || 'Registration failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      <div className="auth-card auth-card-wide">
        <div className="auth-header">
          <div className="auth-logo">🎓</div>
          <h1>Create account</h1>
          <p>Start your EUEE preparation today</p>
        </div>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-row">
            <div className="form-group">
              <label>Full name</label>
              <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Abebe Kebede" required />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="you@example.com" required />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Password</label>
              <input type="password" value={form.password} onChange={e => set('password', e.target.value)} placeholder="Min 6 characters" required minLength={6} />
            </div>
            <div className="form-group">
              <label>Grade</label>
              <select value={form.grade} onChange={e => set('grade', parseInt(e.target.value))}>
                <option value={11}>Grade 11</option>
                <option value={12}>Grade 12</option>
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Stream</label>
              <select value={form.stream} onChange={e => set('stream', e.target.value)}>
                <option value="natural">Natural Science</option>
                <option value="social">Social Science</option>
              </select>
            </div>
            <div className="form-group">
              <label>Region</label>
              <select value={form.region} onChange={e => set('region', e.target.value)}>
                <option value="">Select region</option>
                {['Addis Ababa','Oromia','Amhara','Tigray','SNNPR','Somali','Afar','Dire Dawa','Harari','Gambela','Benishangul-Gumuz'].map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>School (optional)</label>
            <input value={form.school} onChange={e => set('school', e.target.value)} placeholder="Your school name" />
          </div>
          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>
        <div className="auth-footer">Already have an account? <Link to="/login">Sign in</Link></div>
      </div>
    </div>
  );
}