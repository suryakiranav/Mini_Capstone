import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ticketApi from '../api/ticketApi'
import PageHeader from '../components/ui/PageHeader'
import { Input, Select, Textarea, Btn } from '../components/ui/FormField'
import { useToast } from '../components/ui/Toast'

const ISSUE_TYPES = [
  { value: 'no_signal',     label: 'No Signal'      },
  { value: 'slow_internet', label: 'Slow Internet'  },
  { value: 'call_drop',     label: 'Call Drop'      },
  { value: 'other',         label: 'Other'          },
]

const HINTS = {
  no_signal:     'No signal issues are treated as P1 — our team will respond within 2 hours.',
  slow_internet: 'Provide your average speed test results if possible (Mbps).',
  call_drop:     'Include the time and number of drops to help engineers diagnose.',
  other:         'Please be as specific as possible in the description.',
}

export default function ReportIssue() {
  const navigate  = useNavigate()
  const toast     = useToast()

  const [form, setForm]       = useState({ issue_type: 'no_signal', description: '', location: '' })
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(null)

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const ticket = await ticketApi.create(form)
      setSubmitted(ticket)
      toast('Ticket submitted successfully!', 'success')
    } catch (err) {
      toast(err.message, 'error')
    } finally {
      setLoading(false)
    }
  }

  if (submitted) {
    return (
      <div className="fade-in">
        <PageHeader title="Issue Reported" subtitle="Your fault ticket has been created" />
        <div style={{
          background: 'var(--bg-card)', border: '1px solid var(--green)',
          borderLeft: '3px solid var(--green)', borderRadius: 'var(--radius-lg)',
          padding: 28, maxWidth: 500, boxShadow: '0 0 20px rgba(34,197,94,0.07)',
        }}>
          <div style={{ fontSize: '0.67rem', color: 'var(--green)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 18 }}>
            ✓ Ticket Created
          </div>
          {[
            ['Ticket ID',  `#${submitted.id?.slice(-8).toUpperCase()}`],
            ['Issue Type', submitted.issue_type?.replace(/_/g, ' ')],
            ['Location',   submitted.location || '—'],
            ['Status',     submitted.status],
          ].map(([k, v]) => (
            <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: '0.82rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>{k}</span>
              <span style={{ color: 'var(--text-primary)', fontWeight: 600, textTransform: 'capitalize' }}>{v}</span>
            </div>
          ))}
          <div style={{ display: 'flex', gap: 10, marginTop: 22 }}>
            <Btn onClick={() => { setSubmitted(null); setForm({ issue_type: 'no_signal', description: '', location: '' }) }}>
              Report Another
            </Btn>
            <Btn variant="secondary" onClick={() => navigate('/my-tickets')}>
              View My Tickets
            </Btn>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="fade-in">
      <PageHeader title="Report Network Issue" subtitle="Submit a new fault complaint" />
      <div style={{ maxWidth: 540 }}>
        <div style={{
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)', padding: 26, boxShadow: 'var(--shadow-card)',
        }}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 17 }}>
            <Select label="Issue Type" value={form.issue_type} onChange={set('issue_type')}>
              {ISSUE_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </Select>

            <Input
              label="Location / Area"
              type="text"
              placeholder="e.g. Anna Nagar, Chennai"
              value={form.location}
              onChange={set('location')}
            />

            <Textarea
              label="Description"
              placeholder="Describe the issue — when it started, devices affected, any error messages…"
              value={form.description}
              onChange={set('description')}
              required
              style={{ minHeight: 110 }}
            />

            {/* Contextual hint */}
            <div style={{
              background: 'var(--bg-panel)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-sm)', padding: '9px 13px',
              fontSize: '0.72rem', color: 'var(--text-muted)',
            }}>
              <span style={{ color: 'var(--amber)' }}>ℹ</span>{' '}{HINTS[form.issue_type]}
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <Btn type="submit" loading={loading}>Submit Ticket</Btn>
              <Btn type="button" variant="secondary" onClick={() => navigate('/dashboard')}>Cancel</Btn>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
