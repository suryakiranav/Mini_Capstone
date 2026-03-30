import React, { useEffect, useState } from 'react';
import ticketApi from '../api/ticketApi';
import adminApi from '../api/adminApi';
import PageHeader from '../components/ui/PageHeader';
import TicketTable from '../components/ui/TicketTable';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';
import { Select, Btn } from '../components/ui/FormField';
import Spinner from '../components/ui/Spinner';
import { useToast } from '../components/ui/Toast';

const FILTERS = ['all', 'open', 'assigned', 'resolved'];

export default function AdminTickets() {
  const [tickets, setTickets] = useState([]);
  const [engineers, setEngineers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState(null);
  const [engineerId, setEngineerId] = useState('');
  const [assigning, setAssigning] = useState(false);
  const toast = useToast();

  const load = () => {
    setLoading(true);
    Promise.all([ticketApi.getAll(), adminApi.getEngineers()])
      .then(([t, e]) => { setTickets(t); setEngineers(e); })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const filtered = filter === 'all' ? tickets : tickets.filter((t) => t.status === filter);

  const handleAssign = async () => {
    if (!engineerId) return toast('Select an engineer first', 'error');
    setAssigning(true);
    try {
      await ticketApi.assign(selected.id, engineerId);
      toast('Ticket assigned successfully!', 'success');
      setSelected(null);
      load();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setAssigning(false);
    }
  };

  return (
    <div className="fade-in">
      <PageHeader
        title="All Tickets"
        subtitle={`${tickets.length} total tickets in system`}
      />

      {/* Filter tabs */}
      <div className="fade-in-delay-1" style={{ display: 'flex', gap: 6, marginBottom: 20 }}>
        {FILTERS.map((f) => {
          const count = f === 'all' ? tickets.length : tickets.filter((t) => t.status === f).length;
          const active = filter === f;
          return (
            <button key={f} onClick={() => setFilter(f)} style={{
              display: 'flex', alignItems: 'center', gap: 7,
              padding: '6px 14px',
              background: active ? 'var(--amber-glow)' : 'var(--bg-card)',
              border: active ? '1px solid var(--amber-dim)' : '1px solid var(--border)',
              borderRadius: 'var(--radius-sm)',
              color: active ? 'var(--amber)' : 'var(--text-secondary)',
              fontFamily: 'var(--font-mono)', fontSize: '0.75rem',
              cursor: 'pointer', letterSpacing: '0.05em', textTransform: 'uppercase',
              transition: 'all 0.15s',
            }}>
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
          <TicketTable
            tickets={filtered}
            onRowClick={(t) => { if (t.status === 'open') { setSelected(t); setEngineerId(''); } }}
            actions={(t) =>
              t.status === 'open' ? (
                <Btn
                  style={{ padding: '4px 12px', fontSize: '0.72rem' }}
                  onClick={() => { setSelected(t); setEngineerId(''); }}
                >
                  Assign
                </Btn>
              ) : (
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>—</span>
              )
            }
          />
        )}
      </div>

      {/* Assign Modal */}
      {selected && (
        <Modal title="Assign Ticket to Engineer" onClose={() => setSelected(null)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Ticket info */}
            <div style={{
              background: 'var(--bg-base)', borderRadius: 'var(--radius-sm)',
              padding: '12px 14px', border: '1px solid var(--border)',
            }}>
              {[
                ['Ticket ID', `#${selected.id?.slice(-8).toUpperCase()}`],
                ['Issue', selected.issue_type?.replace('_', ' ')],
                ['Location', selected.location || '—'],
              ].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', fontSize: '0.78rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>{k}</span>
                  <span style={{ color: 'var(--text-primary)', textTransform: 'capitalize' }}>{v}</span>
                </div>
              ))}
            </div>

            <Select
              label="Assign to Engineer"
              value={engineerId}
              onChange={(e) => setEngineerId(e.target.value)}
            >
              <option value="">— Select Engineer —</option>
              {engineers.map((e) => (
                <option key={e.id} value={e.id}>{e.name} ({e.email})</option>
              ))}
            </Select>

            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <Btn variant="secondary" onClick={() => setSelected(null)}>Cancel</Btn>
              <Btn loading={assigning} onClick={handleAssign}>Assign Ticket</Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
