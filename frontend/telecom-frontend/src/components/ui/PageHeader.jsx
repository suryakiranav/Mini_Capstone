import React from 'react';

export default function PageHeader({ title, subtitle, actions }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
      marginBottom: 28, paddingBottom: 20,
      borderBottom: '1px solid var(--border)',
    }}>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
          <div style={{ width: 3, height: 22, background: 'var(--amber)', borderRadius: 2 }} />
          <h1 style={{
            fontFamily: 'var(--font-display)', fontWeight: 800,
            fontSize: '1.35rem', letterSpacing: '0.02em',
            color: 'var(--text-primary)',
          }}>{title}</h1>
        </div>
        {subtitle && (
          <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginLeft: 13 }}>{subtitle}</p>
        )}
      </div>
      {actions && <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>{actions}</div>}
    </div>
  );
}
