import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import authApi from '../api/authApi'
import { Input, Select, Btn } from '../components/ui/FormField'

export default function RegisterPage() {
  const navigate = useNavigate()
  const [form, setForm]       = useState({ username: '', email: '', password: '', role: 'customer' })
  const [error, setError]     = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone]       = useState(false)

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await authApi.register(form)
      setDone(true)
      setTimeout(() => navigate('/login'), 1800)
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
      backgroundImage: `radial-gradient(ellipse 55% 45% at 80% 30%, rgba(245,158,11,0.05) 0%, transparent 70%)`,
    }}>
      <div className="fade-in" style={{ width: 420, maxWidth: '94vw' }}>

        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: 48, height: 48, background: 'var(--amber)', borderRadius: 10,
            fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 22, color: '#000',
            marginBottom: 14, boxShadow: '0 0 24px rgba(245,158,11,0.3)',
          }}>N</div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.6rem', color: 'var(--text-primary)', marginBottom: 4 }}>
            Create Account
          </h1>
          <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            TeleNOC Fault Management
          </p>
        </div>

        <div style={{
          background: 'var(--bg-panel)', border: '1px solid var(--border-bright)',
          borderRadius: 'var(--radius-lg)', padding: '28px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
        }}>
          {done ? (
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <div style={{ fontSize: 32, marginBottom: 12, color: 'var(--green)' }}>✓</div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 6 }}>Account created!</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Redirecting to login…</div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Input label="Full Name"      type="text"     placeholder="Jane Engineer"               value={form.username}     onChange={set('username')}     required />
              <Input label="Email Address"  type="email"    placeholder="jane@telecom.com"            value={form.email}    onChange={set('email')}    required />
              <Input label="Password"       type="password" placeholder="8+ chars, 1 digit, 1 upper" value={form.password} onChange={set('password')} required />
              <Select label="Role" value={form.role} onChange={set('role')}>
                <option value="customer">Customer</option>
                <option value="engineer">Field Engineer</option>
                <option value="admin">Admin / NOC</option>
              </Select>

              {error && (
                <div style={{
                  padding: '9px 12px',
                  background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.3)',
                  borderRadius: 'var(--radius-sm)', fontSize: '0.78rem', color: 'var(--red)',
                }}>⚠ {error}</div>
              )}

              <Btn type="submit" loading={loading} style={{ width: '100%', padding: '10px', marginTop: 4 }}>
                REGISTER
              </Btn>
            </form>
          )}

          <div style={{ marginTop: 18, textAlign: 'center', fontSize: '0.74rem', color: 'var(--text-muted)' }}>
            Already registered?{' '}
            <Link to="/login" style={{ color: 'var(--amber)', textDecoration: 'none' }}>Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
