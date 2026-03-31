import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ticketApi from '../api/ticketApi'
import PageHeader from '../components/ui/PageHeader'
import StatCard   from '../components/ui/StatCard'
import TicketTable from '../components/ui/TicketTable'
import Spinner    from '../components/ui/Spinner'
import { Btn }    from '../components/ui/FormField'

export default function Dashboard() {
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    ticketApi.getMine()
      .then(setTickets)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const open     = tickets.filter((t) => t.status === 'open').length
  const assigned = tickets.filter((t) => t.status === 'assigned').length
  const resolved = tickets.filter((t) => t.status === 'resolved').length

  return (
    <div className="fade-in">
      <PageHeader
        title="My Dashboard"
        subtitle="Track your reported network issues"
        actions={<Btn onClick={() => navigate('/report')}>⊕ Report Issue</Btn>}
      />

      <div className="fade-in-delay-1" style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 28 }}>
        <StatCard label="Total Tickets" value={tickets.length} icon="≡" />
        <StatCard label="Open"          value={open}           accent="var(--amber)" icon="◉" />
        <StatCard label="In Progress"   value={assigned}       accent="var(--blue)"  icon="◈" />
        <StatCard label="Resolved"      value={resolved}       accent="var(--green)" icon="✓" />
      </div>

      <div className="fade-in-delay-2">
        <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 14 }}>
          Recent Tickets
        </div>
        {loading
          ? <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}><Spinner size={28} /></div>
          : <TicketTable tickets={tickets} />
        }
      </div>
    </div>
  )
}
