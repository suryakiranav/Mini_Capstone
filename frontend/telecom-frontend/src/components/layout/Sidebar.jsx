import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const NAV = {
  customer: [
    { to: '/dashboard',  icon: '◈', label: 'Dashboard'    },
    { to: '/report',     icon: '⊕', label: 'Report Issue' },
    { to: '/my-tickets', icon: '≡', label: 'My Tickets'   },
  ],
  engineer: [
    { to: '/engineer',   icon: '◈', label: 'Dashboard'         },
    { to: '/my-tickets', icon: '≡', label: 'Assigned Tickets'  },
  ],
  admin: [
    { to: '/admin',            icon: '◈', label: 'Dashboard'     },
    { to: '/admin/tickets',    icon: '≡', label: 'All Tickets'   },
    { to: '/admin/network',    icon: '⬡', label: 'Network Nodes' },
    { to: '/admin/engineers',  icon: '◉', label: 'Engineers'     },
  ],
}

export default function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const links = NAV[user?.role] || []

  return (
    <aside style={{
      width: 220, minHeight: '100vh',
      background: 'var(--bg-panel)',
      borderRight: '1px solid var(--border)',
      display: 'flex', flexDirection: 'column',
      position: 'fixed', top: 0, left: 0, bottom: 0, zIndex: 100,
    }}>

      {/* Logo */}
      <div style={{ padding: '20px 18px 16px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 34, height: 34, background: 'var(--amber)', borderRadius: 7,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 18, color: '#000',
            boxShadow: '0 0 16px rgba(245,158,11,0.3)',
          }}>N</div>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '0.95rem', color: 'var(--text-primary)' }}>
              TeleNOC
            </div>
            <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              Fault Mgmt v1.0
            </div>
          </div>
        </div>
      </div>

      {/* Role badge */}
      <div style={{ padding: '11px 18px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 5 }}>
          Logged in as
        </div>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          background: 'var(--amber-glow)', border: '1px solid var(--amber-dim)',
          borderRadius: 3, padding: '3px 9px',
          fontSize: '0.7rem', color: 'var(--amber)',
          fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em',
        }}>
          <span style={{
            width: 6, height: 6, background: 'var(--amber)',
            borderRadius: '50%', animation: 'pulse-dot 2s ease infinite',
          }} />
          {user?.role}
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '10px 0', overflowY: 'auto' }}>
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to.split('/').length <= 2}
            style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '9px 18px', textDecoration: 'none',
              fontSize: '0.8rem', fontFamily: 'var(--font-mono)',
              color: isActive ? 'var(--amber)' : 'var(--text-secondary)',
              background: isActive ? 'var(--amber-glow)' : 'transparent',
              borderRight: isActive ? '2px solid var(--amber)' : '2px solid transparent',
              transition: 'all 0.15s',
            })}
          >
            <span style={{ fontSize: 12, opacity: 0.8 }}>{link.icon}</span>
            {link.label}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div style={{ padding: '14px 18px', borderTop: '1px solid var(--border)' }}>
        <button
          onClick={() => { logout(); navigate('/login') }}
          style={{
            width: '100%', padding: '8px',
            background: 'transparent', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-sm)', color: 'var(--text-muted)',
            fontFamily: 'var(--font-mono)', fontSize: '0.74rem',
            cursor: 'pointer', letterSpacing: '0.05em', transition: 'all 0.15s',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--red)'; e.currentTarget.style.color = 'var(--red)' }}
          onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-muted)' }}
        >
          ⏻ LOGOUT
        </button>
      </div>
    </aside>
  )
}
