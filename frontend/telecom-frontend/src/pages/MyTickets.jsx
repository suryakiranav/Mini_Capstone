import React, { useEffect, useState } from 'react';
import ticketApi from '../api/ticketApi';
import PageHeader from '../components/ui/PageHeader';
import TicketTable from '../components/ui/TicketTable';
import Badge from '../components/ui/Badge';
import { Btn } from '../components/ui/FormField';
import Spinner from '../components/ui/Spinner';
import { useNavigate } from 'react-router-dom';

const FILTERS = ['all', 'open', 'assigned', 'resolved'];

export default function MyTickets() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const navigate = useNavigate();

  useEffect(() => {
    ticketApi.getMine()
      .then(setTickets)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'all' ? tickets : tickets.filter((t) => t.status === filter);

  return (
    <div className="fade-in">
      <PageHeader
        title="My Tickets"
        subtitle={`${tickets.length} total tickets`}
        actions={<Btn onClick={() => navigate('/report')}>⊕ New Ticket</Btn>}
      />

      {/* Filter tabs */}
      <div className="fade-in-delay-1" style={{ display: 'flex', gap: 6, marginBottom: 20 }}>
        {FILTERS.map((f) => {
          const count = f === 'all' ? tickets.length : tickets.filter((t) => t.status === f).length;
          const active = filter === f;
          return (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                display: 'flex', alignItems: 'center', gap: 7,
                padding: '6px 14px',
                background: active ? 'var(--amber-glow)' : 'var(--bg-card)',
                border: active ? '1px solid var(--amber-dim)' : '1px solid var(--border)',
                borderRadius: 'var(--radius-sm)',
                color: active ? 'var(--amber)' : 'var(--text-secondary)',
                fontFamily: 'var(--font-mono)', fontSize: '0.75rem',
                cursor: 'pointer', letterSpacing: '0.05em', textTransform: 'uppercase',
                transition: 'all 0.15s',
              }}
            >
              {f}
              <span style={{
                background: active ? 'var(--amber)' : 'var(--border)',
                color: active ? '#000' : 'var(--text-muted)',
                borderRadius: 10, padding: '1px 6px', fontSize: '0.65rem', fontWeight: 700,
              }}>{count}</span>
            </button>
          );
        })}
      </div>

      <div className="fade-in-delay-2">
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}><Spinner size={28} /></div>
        ) : (
          <TicketTable tickets={filtered} />
        )}
      </div>
    </div>
  );
}
