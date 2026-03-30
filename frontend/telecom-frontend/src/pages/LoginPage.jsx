import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import authApi from '../api/authApi';
import { Input, Btn } from '../components/ui/FormField';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await authApi.login(form);
      login(data.access_token, data.role);
      if (data.role === 'admin') navigate('/admin');
      else if (data.role === 'engineer') navigate('/engineer');
      else navigate('/dashboard');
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
      backgroundImage: `
        radial-gradient(ellipse 60% 40% at 20% 60%, rgba(245,158,11,0.04) 0%, transparent 70%),
        repeating-linear-gradient(0deg, transparent, transparent 24px, rgba(255,255,255,0.018) 24px, rgba(255,255,255,0.018) 25px),
        repeating-linear-gradient(90deg, transparent, transparent 24px, rgba(255,255,255,0.012) 24px, rgba(255,255,255,0.012) 25px)
      `,
    }}>
      <div className="fade-in" style={{ width: 400, maxWidth: '94vw' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: 52, height: 52, background: 'var(--amber)', borderRadius: 10,
            fontSize: 26, fontWeight: 900, color: '#000', marginBottom: 16,
            boxShadow: '0 0 30px rgba(245,158,11,0.35)',
          }}>N</div>
          <h1 style={{
            fontFamily: 'var(--font-display)', fontWeight: 800,
            fontSize: '1.8rem', letterSpacing: '0.01em', color: 'var(--text-primary)',
            marginBottom: 6,
          }}>TeleNOC</h1>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            Network Operations Centre
          </p>
        </div>

        {/* Card */}
        <div style={{
          background: 'var(--bg-panel)',
          border: '1px solid var(--border-bright)',
          borderRadius: 'var(--radius-lg)',
          padding: '32px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
        }}>
          <div style={{ marginBottom: 22, fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            — Operator Sign-In
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <Input
              label="Email Address"
              type="email"
              placeholder="operator@telecom.com"
              value={form.email}
              onChange={set('email')}
              required
            />
            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={set('password')}
              required
            />

            {error && (
              <div style={{
                padding: '9px 12px', background: 'rgba(239,68,68,0.08)',
                border: '1px solid rgba(239,68,68,0.3)', borderRadius: 'var(--radius-sm)',
                fontSize: '0.78rem', color: 'var(--red)',
              }}>⚠ {error}</div>
            )}

            <Btn type="submit" loading={loading} style={{ width: '100%', justifyContent: 'center', marginTop: 4, padding: '10px' }}>
              AUTHENTICATE
            </Btn>
          </form>

          <div style={{ marginTop: 20, textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            No account?{' '}
            <Link to="/register" style={{ color: 'var(--amber)', textDecoration: 'none' }}>
              Register here
            </Link>
          </div>
        </div>

        {/* Footer hint */}
        <div style={{ marginTop: 16, textAlign: 'center', fontSize: '0.65rem', color: 'var(--text-muted)', letterSpacing: '0.06em' }}>
          Roles: customer · engineer · admin
        </div>
      </div>
    </div>
  );
}
