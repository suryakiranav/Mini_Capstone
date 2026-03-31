import React from 'react'

const base = {
  width: '100%', background: 'var(--bg-base)',
  border: '1px solid var(--border-bright)', borderRadius: 'var(--radius-sm)',
  padding: '9px 12px', color: 'var(--text-primary)',
  fontFamily: 'var(--font-mono)', fontSize: '0.82rem', outline: 'none',
  transition: 'border-color 0.15s, box-shadow 0.15s',
}

const onFocus = (e) => {
  e.target.style.borderColor = 'var(--amber)'
  e.target.style.boxShadow   = '0 0 0 2px rgba(245,158,11,0.15)'
}
const onBlur  = (e) => {
  e.target.style.borderColor = 'var(--border-bright)'
  e.target.style.boxShadow   = 'none'
}

function Label({ text }) {
  if (!text) return null
  return (
    <span style={{
      display: 'block', fontSize: '0.7rem', color: 'var(--text-secondary)',
      letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 5,
    }}>{text}</span>
  )
}
function Err({ msg }) {
  if (!msg) return null
  return <span style={{ fontSize: '0.7rem', color: 'var(--red)', marginTop: 3, display: 'block' }}>{msg}</span>
}

export function Input({ label, error, style: extra = {}, ...props }) {
  return (
    <label style={{ display: 'block' }}>
      <Label text={label} />
      <input style={{ ...base, ...extra }} onFocus={onFocus} onBlur={onBlur} {...props} />
      <Err msg={error} />
    </label>
  )
}

export function Select({ label, error, children, style: extra = {}, ...props }) {
  return (
    <label style={{ display: 'block' }}>
      <Label text={label} />
      <select
        style={{
          ...base, cursor: 'pointer', appearance: 'none',
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M0 0l5 5 5-5' stroke='%238b9bb4' stroke-width='1.5' fill='none'/%3E%3C/svg%3E")`,
          backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center',
          ...extra,
        }}
        onFocus={onFocus} onBlur={onBlur} {...props}
      >
        {children}
      </select>
      <Err msg={error} />
    </label>
  )
}

export function Textarea({ label, error, style: extra = {}, ...props }) {
  return (
    <label style={{ display: 'block' }}>
      <Label text={label} />
      <textarea
        style={{ ...base, resize: 'vertical', minHeight: 80, ...extra }}
        onFocus={onFocus} onBlur={onBlur} {...props}
      />
      <Err msg={error} />
    </label>
  )
}

export function Btn({ children, variant = 'primary', loading = false, style: extra = {}, ...props }) {
  const V = {
    primary:   { background: 'var(--amber)', color: '#000', border: 'none' },
    secondary: { background: 'transparent', color: 'var(--text-primary)', border: '1px solid var(--border-bright)' },
    danger:    { background: 'var(--red-dim)', color: 'var(--red)', border: '1px solid var(--red)' },
    ghost:     { background: 'transparent', color: 'var(--text-secondary)', border: 'none' },
  }
  return (
    <button
      {...props}
      disabled={loading || props.disabled}
      onMouseEnter={(e) => { if (!loading && !props.disabled) e.currentTarget.style.filter = 'brightness(1.15)' }}
      onMouseLeave={(e) => { e.currentTarget.style.filter = 'none' }}
      style={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8,
        padding: '8px 18px', borderRadius: 'var(--radius-sm)',
        fontFamily: 'var(--font-mono)', fontWeight: 700,
        fontSize: '0.78rem', letterSpacing: '0.06em',
        cursor: loading || props.disabled ? 'not-allowed' : 'pointer',
        opacity: props.disabled ? 0.5 : 1,
        transition: 'filter 0.15s',
        ...V[variant], ...extra,
      }}
    >
      {loading && (
        <span style={{
          width: 13, height: 13,
          border: '2px solid rgba(0,0,0,0.25)', borderTopColor: variant === 'primary' ? '#000' : 'var(--amber)',
          borderRadius: '50%', animation: 'spin 0.6s linear infinite', display: 'inline-block',
        }} />
      )}
      {children}
    </button>
  )
}
