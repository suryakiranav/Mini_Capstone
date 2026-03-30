import React, { useEffect, useState } from 'react';
import adminApi from '../api/adminApi';
import PageHeader from '../components/ui/PageHeader';
import Badge from '../components/ui/Badge';
import Spinner from '../components/ui/Spinner';

export default function AdminEngineers() {
  const [engineers, setEngineers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.getEngineers().then(setEngineers).catch(console.error).finally(() => setLoading(false));
  }, []);

  return (
    <div className="fade-in">
      <PageHeader title="Field Engineers" subtitle={`${engineers.length} engineers registered in system`} />

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}><Spinner size={28} /></div>
      ) : engineers.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '48px 20px', color: 'var(--text-muted)', border: '1px dashed var(--border)', borderRadius: 'var(--radius-md)', fontSize: '0.8rem' }}>
          <div style={{ fontSize: 28, marginBottom: 8, opacity: 0.3 }}>◉</div>
          No engineers registered yet
        </div>
      ) : (
        <div className="fade-in-delay-1" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 14 }}>
          {engineers.map((eng, i) => (
            <div key={eng.id} className={`fade-in-delay-${Math.min(i + 1, 4)}`} style={{
              background: 'var(--bg-card)', border: '1px solid var(--border)',
              borderLeft: `3px solid ${eng.is_active ? 'var(--green)' : 'var(--red)'}`,
              borderRadius: 'var(--radius-md)', padding: '16px 18px',
              boxShadow: 'var(--shadow-card)',
            }}>
              {/* Avatar */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <div style={{
                  width: 38, height: 38, borderRadius: '50%',
                  background: 'linear-gradient(135deg, var(--blue-dim), var(--blue))',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '0.95rem', color: '#fff',
                  flexShrink: 0,
                }}>
                  {eng.name?.charAt(0).toUpperCase()}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.88rem', color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {eng.name}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {eng.email}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Badge label="engineer" />
                <Badge label={eng.is_active ? 'active' : 'down'} dot />
              </div>

              <div style={{ marginTop: 10, padding: '8px 10px', background: 'var(--bg-panel)', borderRadius: 'var(--radius-sm)', fontSize: '0.68rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', letterSpacing: '0.04em' }}>
                ID: {eng.id?.slice(-12).toUpperCase()}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
