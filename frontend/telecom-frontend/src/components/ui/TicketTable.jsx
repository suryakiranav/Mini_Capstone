import React from 'react';
import Badge from './Badge';

function fmt(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: '2-digit',
    hour: '2-digit', minute: '2-digit', hour12: false,
  });
}

function truncate(str, n = 52) {
  return str && str.length > n ? str.slice(0, n) + '…' : str;
}

export default function TicketTable({ tickets, onRowClick, actions }) {
  if (!tickets || tickets.length === 0) {
    return (
      <div style={{
        textAlign: 'center', padding: '48px 20px',
        color: 'var(--text-muted)', fontSize: '0.8rem',
        border: '1px dashed var(--border)', borderRadius: 'var(--radius-md)',
        fontFamily: 'var(--font-mono)',
      }}>
        <div style={{ fontSize: 32, marginBottom: 10, opacity: 0.3 }}>◻</div>
        No tickets found
      </div>
    );
  }

  const TH = ({ children, align = 'left' }) => (
    <th style={{
      textAlign: align, padding: '9px 14px',
      fontSize: '0.65rem', color: 'var(--text-muted)',
      textTransform: 'uppercase', letterSpacing: '0.1em',
      fontWeight: 700, borderBottom: '1px solid var(--border)',
      whiteSpace: 'nowrap',
    }}>{children}</th>
  );

  return (
    <div style={{ overflowX: 'auto', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead style={{ background: 'var(--bg-card)' }}>
          <tr>
            <TH>Ticket ID</TH>
            <TH>Type</TH>
            <TH>Description</TH>
            <TH>Location</TH>
            <TH>Status</TH>
            <TH>Created</TH>
            {actions && <TH align="center">Actions</TH>}
          </tr>
        </thead>
        <tbody>
          {tickets.map((t, i) => (
            <tr
              key={t.id}
              className={i % 2 === 0 ? '' : ''}
              onClick={() => onRowClick && onRowClick(t)}
              style={{
                cursor: onRowClick ? 'pointer' : 'default',
                background: i % 2 === 0 ? 'var(--bg-panel)' : 'var(--bg-card)',
                transition: 'background 0.12s',
                borderBottom: '1px solid var(--border)',
              }}
              onMouseEnter={(e) => { if (onRowClick) e.currentTarget.style.background = 'var(--bg-hover)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = i % 2 === 0 ? 'var(--bg-panel)' : 'var(--bg-card)'; }}
            >
              <td style={{ padding: '10px 14px', fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                #{t.id?.slice(-8).toUpperCase()}
              </td>
              <td style={{ padding: '10px 14px' }}>
                <Badge label={t.issue_type?.replace('_', ' ')} />
              </td>
              <td style={{ padding: '10px 14px', fontSize: '0.8rem', color: 'var(--text-secondary)', maxWidth: 260 }}>
                {truncate(t.description)}
              </td>
              <td style={{ padding: '10px 14px', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                {t.location || '—'}
              </td>
              <td style={{ padding: '10px 14px' }}>
                <Badge label={t.status} dot />
              </td>
              <td style={{ padding: '10px 14px', fontSize: '0.72rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                {fmt(t.created_at)}
              </td>
              {actions && (
                <td style={{ padding: '10px 14px', textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
                  {actions(t)}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
