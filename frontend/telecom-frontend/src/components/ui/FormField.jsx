import React from 'react';

const baseInput = {
  width: '100%',
  background: 'var(--bg-base)',
  border: '1px solid var(--border-bright)',
  borderRadius: 'var(--radius-sm)',
  padding: '9px 12px',
  color: 'var(--text-primary)',
  fontFamily: 'var(--font-mono)',
  fontSize: '0.82rem',
  outline: 'none',
  transition: 'border-color 0.15s, box-shadow 0.15s',
};

const focusStyle = { borderColor: 'var(--amber)', boxShadow: '0 0 0 2px var(--amber-glow)' };

function withFocus(el) {
  return React.cloneElement(el, {
    onFocus: (e) => { Object.assign(e.target.style, focusStyle); },
    onBlur:  (e) => { e.target.style.borderColor = 'var(--border-bright)'; e.target.style.boxShadow = 'none'; },
  });
}

export function Input({ label, error, ...props }) {
  return (
    <label style={{ display: 'block' }}>
      {label && <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-secondary)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 5 }}>{label}</span>}
      {withFocus(<input style={baseInput} {...props} />)}
      {error && <span style={{ fontSize: '0.72rem', color: 'var(--red)', marginTop: 3, display: 'block' }}>{error}</span>}
    </label>
  );
}

export function Select({ label, error, children, ...props }) {
  return (
    <label style={{ display: 'block' }}>
      {label && <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-secondary)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 5 }}>{label}</span>}
      {withFocus(
        <select style={{ ...baseInput, cursor: 'pointer', appearance: 'none', backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%238b9bb4' stroke-width='1.5' fill='none'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center' }} {...props}>
          {children}
        </select>
      )}
      {error && <span style={{ fontSize: '0.72rem', color: 'var(--red)', marginTop: 3, display: 'block' }}>{error}</span>}
    </label>
  );
}

export function Textarea({ label, error, ...props }) {
  return (
    <label style={{ display: 'block' }}>
      {label && <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-secondary)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 5 }}>{label}</span>}
      {withFocus(<textarea style={{ ...baseInput, resize: 'vertical', minHeight: 80 }} {...props} />)}
      {error && <span style={{ fontSize: '0.72rem', color: 'var(--red)', marginTop: 3, display: 'block' }}>{error}</span>}
    </label>
  );
}

export function Btn({ children, variant = 'primary', loading = false, style: extra = {}, ...props }) {
  const styles = {
    primary: { background: 'var(--amber)', color: '#000', border: 'none' },
    secondary: { background: 'transparent', color: 'var(--text-primary)', border: '1px solid var(--border-bright)' },
    danger: { background: 'var(--red-dim)', color: 'var(--red)', border: '1px solid var(--red)' },
    ghost: { background: 'transparent', color: 'var(--text-secondary)', border: 'none' },
  };
  return (
    <button
      {...props}
      disabled={loading || props.disabled}
      style={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8,
        padding: '8px 18px',
        borderRadius: 'var(--radius-sm)',
        fontFamily: 'var(--font-mono)',
        fontWeight: 700,
        fontSize: '0.78rem',
        letterSpacing: '0.06em',
        cursor: loading || props.disabled ? 'not-allowed' : 'pointer',
        opacity: props.disabled ? 0.5 : 1,
        transition: 'opacity 0.15s, filter 0.15s',
        ...styles[variant],
        ...extra,
      }}
      onMouseEnter={(e) => { if (!loading && !props.disabled) e.currentTarget.style.filter = 'brightness(1.15)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.filter = 'none'; }}
    >
      {loading && <span style={{ width:14, height:14, border:'2px solid rgba(0,0,0,0.3)', borderTopColor:'#000', borderRadius:'50%', animation:'spin 0.6s linear infinite', display:'inline-block' }} />}
      {children}
    </button>
  );
}
