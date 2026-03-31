import React, { useEffect, useState } from 'react'
import ticketApi  from '../api/ticketApi'
import PageHeader from '../components/ui/PageHeader'
import StatCard   from '../components/ui/StatCard'
import Modal      from '../components/ui/Modal'
import Badge      from '../components/ui/Badge'
import Spinner    from '../components/ui/Spinner'
import { Textarea, Btn } from '../components/ui/FormField'
import { useToast } from '../components/ui/Toast'

function fmt(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
}

export default function EngineerDashboard() {
  const [assignments, setAssignments] = useState([])
  const [loading, setLoading]         = useState(true)
  const [selected, setSelected]       = useState(null)
  const [notes, setNotes]             = useState('')
  const [resolving, setResolving]     = useState(false)
  const toast = useToast()

  const load = () => {
    setLoading(true)
    ticketApi.getEngineerTasks()
      .then(setAssignments)
      .catch(console.error)
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const handleResolve = async () => {
    setResolving(true)
    try {
      await ticketApi.resolve(selected.ticket_id, notes)
      toast('Ticket resolved successfully!', 'success')
      setSelected(null)
      setNotes('')
      load()
    } catch (err) {
      toast(err.message, 'error')
    } finally {
      setResolving(false)
    }
  }

  const active    = assignments.filter((a) => a.status === 'assigned')
  const completed = assignments.filter((a) => a.status === 'completed')

  return (
    <div className="fade-in">
      <PageHeader title="Engineer Dashboard" subtitle="Manage your assigned fault tickets" />

      <div className="fade-in-delay-1" style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16, marginBottom: 28 }}>
        <StatCard label="Active Assignments" value={active.length}      accent="var(--blue)"  icon="◈" />
        <StatCard label="Completed"          value={completed.length}   accent="var(--green)" icon="✓" />
        <StatCard label="Total Handled"      value={assignments.length}                        icon="≡" />
      </div>

      <div className="fade-in-delay-2">
        <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 14 }}>
          Active Assignments
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}><Spinner size={28} /></div>
        ) : active.length === 0 ? (
          <div style={{
            textAlign: 'center', padding: '44px 20px',
            color: 'var(--text-muted)', fontSize: '0.8rem',
            border: '1px dashed var(--border)', borderRadius: 'var(--radius-md)',
          }}>
            <div style={{ fontSize: 26, marginBottom: 8, opacity: 0.25 }}>◻</div>
            No active assignments — you&apos;re all caught up
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {active.map((a) => (
              <div key={a.id} style={{
                background: 'var(--bg-card)', border: '1px solid var(--border)',
                borderLeft: '3px solid var(--blue)', borderRadius: 'var(--radius-md)',
                padding: '16px 20px', display: 'flex', alignItems: 'center',
                justifyContent: 'space-between', gap: 16, boxShadow: 'var(--shadow-card)',
              }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                      #{a.ticket_id?.slice(-8).toUpperCase()}
                    </span>
                    <Badge label="assigned" dot />
                  </div>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                    Assigned: {fmt(a.assigned_at)}
                  </div>
                </div>
                <Btn onClick={() => { setSelected(a); setNotes('') }}>Mark Resolved</Btn>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Resolve Modal */}
      {selected && (
        <Modal title="Resolve Ticket" onClose={() => setSelected(null)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{
              background: 'var(--bg-base)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-sm)', padding: '10px 14px',
              fontSize: '0.78rem', color: 'var(--text-secondary)',
            }}>
              Ticket <span style={{ color: 'var(--amber)' }}>#{selected.ticket_id?.slice(-8).toUpperCase()}</span> will be marked as resolved.
            </div>
            <Textarea
              label="Resolution Notes (optional)"
              placeholder="Describe what was done to fix the issue…"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              style={{ minHeight: 100 }}
            />
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <Btn variant="secondary" onClick={() => setSelected(null)}>Cancel</Btn>
              <Btn loading={resolving} onClick={handleResolve}>Confirm Resolved</Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
