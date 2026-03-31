import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import authApi from '../api/authApi'
import { Input, Btn } from '../components/ui/FormField'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate  = useNavigate()

  const [form, setForm]     = useState({ email: '', password: '' })
  const [error, setError]   = useState('')
  const [loading, setLoading] = useState(false)

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await authApi.login(form)
      login(data.access_token, data.role)
      if      (data.role === 'admin')    navigate('/admin')
      else if (data.role === 'engineer') navigate('/engineer')
      else                               navigate('/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg-base)',
      backgroundImage: `
        radial-gradient(ellipse 55% 45% at 20% 60%, rgba(245,158,11,0.05) 0%, transparent 70%),
        repeating-linear-gradient(0deg,  transparent, transparent 24px, rgba(255,255,255,0.018) 24px, rgba(255,255,255,0.018) 25px),
        repeating-linear-gradient(90deg, transparent, transparent 24px, rgba(255,255,255,0.012) 24px, rgba(255,255,255,0.012) 25px)
      `,
    }}>
      <div className="fade-in" style={{ width: 400, maxWidth: '94vw' }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: 54, height: 54, background: 'var(--amber)', borderRadius: 12,
            fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 26, color: '#000',
            marginBottom: 16, boxShadow: '0 0 32px rgba(245,158,11,0.4)',
          }}>N</div>
          <h1 style={{
            fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.8rem',
            color: 'var(--text-primary)', marginBottom: 5,
          }}>TeleNOC</h1>
          <p style={{ fontSize: '0.73rem', color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
            Network Operations Centre
          </p>
        </div>

        {/* Card */}
        <div style={{
          background: 'var(--bg-panel)', border: '1px solid var(--border-bright)',
          borderRadius: 'var(--radius-lg)', padding: '30px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
        }}>
          <div style={{ marginBottom: 20, fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            — Operator Sign-In
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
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
                padding: '9px 12px',
                background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.3)',
                borderRadius: 'var(--radius-sm)', fontSize: '0.78rem', color: 'var(--red)',
              }}>⚠ {error}</div>
            )}

            <Btn type="submit" loading={loading} style={{ width: '100%', padding: '10px', marginTop: 4 }}>
              AUTHENTICATE
            </Btn>
          </form>

          <div style={{ marginTop: 18, textAlign: 'center', fontSize: '0.74rem', color: 'var(--text-muted)' }}>
            No account?{' '}
            <Link to="/register" style={{ color: 'var(--amber)', textDecoration: 'none' }}>Register here</Link>
          </div>
        </div>

        <div style={{ marginTop: 14, textAlign: 'center', fontSize: '0.63rem', color: 'var(--text-muted)', letterSpacing: '0.06em' }}>
          Roles available: customer · engineer · admin
        </div>
      </div>
    </div>
  )
}
