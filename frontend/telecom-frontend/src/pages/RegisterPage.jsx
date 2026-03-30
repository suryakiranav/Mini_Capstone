import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import authApi from '../api/authApi';
import { Input, Select, Btn } from '../components/ui/FormField';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'customer' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await authApi.register(form);
      navigate('/login');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg-base)',
      backgroundImage: `radial-gradient(ellipse 60% 40% at 80% 30%, rgba(245,158,11,0.04) 0%, transparent 70%)`,
    }}>
      <div className="fade-in" style={{ width: 420, maxWidth: '94vw' }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: 48, height: 48, background: 'var(--amber)', borderRadius: 10,
            fontSize: 24, fontWeight: 900, color: '#000', marginBottom: 14,
            boxShadow: '0 0 24px rgba(245,158,11,0.3)',
          }}>N</div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.6rem', color: 'var(--text-primary)', marginBottom: 4 }}>
            Create Account
          </h1>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
            TeleNOC Fault Management
          </p>
        </div>

        <div style={{
          background: 'var(--bg-panel)', border: '1px solid var(--border-bright)',
          borderRadius: 'var(--radius-lg)', padding: '30px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
        }}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
            <Input label="Full Name" type="text" placeholder="Jane Engineer" value={form.name} onChange={set('name')} required />
            <Input label="Email Address" type="email" placeholder="jane@telecom.com" value={form.email} onChange={set('email')} required />
            <Input label="Password" type="password" placeholder="Min 8 chars, 1 digit, 1 uppercase" value={form.password} onChange={set('password')} required />
            <Select label="Role" value={form.role} onChange={set('role')}>
              <option value="customer">Customer</option>
              <option value="engineer">Field Engineer</option>
              <option value="admin">Admin / NOC</option>
            </Select>

            {error && (
              <div style={{
                padding: '9px 12px', background: 'rgba(239,68,68,0.08)',
                border: '1px solid rgba(239,68,68,0.3)', borderRadius: 'var(--radius-sm)',
                fontSize: '0.78rem', color: 'var(--red)',
              }}>⚠ {error}</div>
            )}

            <Btn type="submit" loading={loading} style={{ width: '100%', justifyContent: 'center', marginTop: 4, padding: '10px' }}>
              REGISTER
            </Btn>
          </form>

          <div style={{ marginTop: 18, textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Already registered?{' '}
            <Link to="/login" style={{ color: 'var(--amber)', textDecoration: 'none' }}>Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
