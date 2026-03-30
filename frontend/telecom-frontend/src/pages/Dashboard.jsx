import React, { useEffect, useState } from 'react';
import ticketApi from '../api/ticketApi';
import PageHeader from '../components/ui/PageHeader';
import StatCard from '../components/ui/StatCard';
import TicketTable from '../components/ui/TicketTable';
import { Btn } from '../components/ui/FormField';
import Spinner from '../components/ui/Spinner';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    ticketApi.getMine()
      .then(setTickets)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const counts = {
    total: tickets.length,
    open: tickets.filter((t) => t.status === 'open').length,
    assigned: tickets.filter((t) => t.status === 'assigned').length,
    resolved: tickets.filter((t) => t.status === 'resolved').length,
  };

  return (
    <div className="fade-in">
      <PageHeader
        title="My Dashboard"
        subtitle="Track your reported network issues"
        actions={
          <Btn onClick={() => navigate('/report')}>⊕ Report Issue</Btn>
        }
      />

      {/* Stats */}
      <div className="fade-in-delay-1" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 28 }}>
        <StatCard label="Total Tickets" value={counts.total} icon="≡" />
        <StatCard label="Open" value={counts.open} accent="var(--amber)" icon="◉" />
        <StatCard label="In Progress" value={counts.assigned} accent="var(--blue)" icon="◈" />
        <StatCard label="Resolved" value={counts.resolved} accent="var(--green)" icon="✓" />
      </div>

      {/* Ticket list */}
      <div className="fade-in-delay-2">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            Recent Tickets
          </span>
        </div>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}><Spinner size={28} /></div>
        ) : (
          <TicketTable tickets={tickets} />
        )}
      </div>
    </div>
  );
}
