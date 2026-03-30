import React, { useEffect, useState } from 'react';
import adminApi from '../api/adminApi';
import PageHeader from '../components/ui/PageHeader';
import StatCard from '../components/ui/StatCard';
import Spinner from '../components/ui/Spinner';

function MiniBar({ label, value, max, color }) {
  const pct = max > 0 ? (value / max) * 100 : 0;
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5, fontSize: '0.73rem' }}>
        <span style={{ color: 'var(--text-secondary)', textTransform: 'capitalize' }}>{label}</span>
        <span style={{ color, fontWeight: 700 }}>{value}</span>
      </div>
      <div style={{ height: 4, background: 'var(--border)', borderRadius: 2, overflow: 'hidden' }}>
        <div style={{
          height: '100%', width: `${pct}%`, background: color,
          borderRadius: 2, transition: 'width 0.8s ease',
        }} />
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.getReports().then(setReport).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="fade-in">
      <PageHeader title="Admin Dashboard" subtitle="NOC overview & SLA metrics" />
      <div style={{ display: 'flex', justifyContent: 'center', padding: 64 }}><Spinner size={32} /></div>
    </div>
  );

  const ts = report?.ticket_summary || {};
  const ns = report?.network_summary || {};

  return (
    <div className="fade-in">
      <PageHeader
        title="Admin Dashboard"
        subtitle="Network Operations Centre — Live Overview"
        actions={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.7rem', color: 'var(--green)' }}>
            <span style={{ width: 6, height: 6, background: 'var(--green)', borderRadius: '50%', animation: 'pulse-dot 2s infinite' }} />
            LIVE
          </div>
        }
      />

      {/* Top KPIs */}
      <div className="fade-in-delay-1" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 28 }}>
        <StatCard label="Total Tickets" value={ts.total} icon="≡" />
        <StatCard label="Open" value={ts.open} accent="var(--amber)" icon="◉" sub="Awaiting assignment" />
        <StatCard label="In Progress" value={ts.assigned} accent="var(--blue)" icon="◈" sub="With engineers" />
        <StatCard label="Resolved" value={ts.resolved} accent="var(--green)" icon="✓" sub={`${ts.resolution_rate_pct ?? 0}% rate`} />
      </div>

      {/* Two-col charts */}
      <div className="fade-in-delay-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>

        {/* Ticket breakdown */}
        <div style={{
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)', padding: '22px 24px',
        }}>
          <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 18 }}>
            Ticket Pipeline
          </div>
          <MiniBar label="open" value={ts.open || 0} max={ts.total || 1} color="var(--amber)" />
          <MiniBar label="assigned" value={ts.assigned || 0} max={ts.total || 1} color="var(--blue)" />
          <MiniBar label="resolved" value={ts.resolved || 0} max={ts.total || 1} color="var(--green)" />

          {/* Resolution rate ring */}
          <div style={{ marginTop: 20, display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ position: 'relative', width: 64, height: 64, flexShrink: 0 }}>
              <svg width="64" height="64" viewBox="0 0 64 64">
                <circle cx="32" cy="32" r="26" fill="none" stroke="var(--border)" strokeWidth="6" />
                <circle
                  cx="32" cy="32" r="26"
                  fill="none" stroke="var(--green)" strokeWidth="6"
                  strokeDasharray={`${2 * Math.PI * 26}`}
                  strokeDashoffset={`${2 * Math.PI * 26 * (1 - (ts.resolution_rate_pct || 0) / 100)}`}
                  strokeLinecap="round"
                  style={{ transform: 'rotate(-90deg)', transformOrigin: 'center', transition: 'stroke-dashoffset 1s ease' }}
                />
              </svg>
              <div style={{
                position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '0.9rem', color: 'var(--green)',
              }}>
                {ts.resolution_rate_pct ?? 0}%
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-primary)', fontWeight: 600 }}>Resolution Rate</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 2 }}>
                {ts.resolved} of {ts.total} tickets resolved
              </div>
            </div>
          </div>
        </div>

        {/* Network health */}
        <div style={{
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)', padding: '22px 24px',
        }}>
          <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 18 }}>
            Network Health
          </div>
          {[
            { label: 'Active Towers', value: ns.active_towers || 0, color: 'var(--green)' },
            { label: 'Down Towers', value: ns.down_towers || 0, color: 'var(--red)' },
            { label: 'Maintenance', value: ns.maintenance_towers || 0, color: 'var(--amber)' },
          ].map(({ label, value, color }) => (
            <div key={label} style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '11px 0', borderBottom: '1px solid var(--border)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 8, height: 8, background: color, borderRadius: '50%' }} />
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{label}</span>
              </div>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.2rem', color }}>{value}</span>
            </div>
          ))}

          <div style={{ marginTop: 18, padding: '12px', background: 'var(--bg-panel)', borderRadius: 'var(--radius-sm)' }}>
            <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Field Engineers</div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.8rem', color: 'var(--cyan)' }}>
              {report?.engineer_count ?? 0}
            </div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>registered in system</div>
          </div>
        </div>
      </div>
    </div>
  );
}
