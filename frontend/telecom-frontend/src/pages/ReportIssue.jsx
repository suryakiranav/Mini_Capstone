import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ticketApi from '../api/ticketApi';
import PageHeader from '../components/ui/PageHeader';
import { Input, Select, Textarea, Btn } from '../components/ui/FormField';
import { useToast } from '../components/ui/Toast';

const ISSUE_TYPES = [
  { value: 'no_signal',     label: 'No Signal' },
  { value: 'slow_internet', label: 'Slow Internet' },
  { value: 'call_drop',     label: 'Call Drop' },
  { value: 'other',         label: 'Other' },
];

export default function ReportIssue() {
  const navigate = useNavigate();
  const toast = useToast();

  const [form, setForm] = useState({ issue_type: 'no_signal', description: '', location: '' });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(null);

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const ticket = await ticketApi.create(form);
      setSubmitted(ticket);
      toast('Ticket submitted successfully!', 'success');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="fade-in">
        <PageHeader title="Issue Reported" subtitle="Your fault ticket has been created" />
        <div style={{
          background: 'var(--bg-card)', border: '1px solid var(--green)',
          borderLeft: '3px solid var(--green)',
          borderRadius: 'var(--radius-lg)', padding: 32, maxWidth: 520,
          boxShadow: '0 0 20px rgba(34,197,94,0.08)',
        }}>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 20, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            ✓ Ticket Created
          </div>
          {[
            ['Ticket ID', `#${submitted.id?.slice(-8).toUpperCase()}`],
            ['Issue Type', submitted.issue_type?.replace('_', ' ')],
            ['Location', submitted.location || '—'],
            ['Status', submitted.status],
          ].map(([k, v]) => (
            <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: '0.82rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>{k}</span>
              <span style={{ color: 'var(--text-primary)', fontWeight: 600, textTransform: 'capitalize' }}>{v}</span>
            </div>
          ))}
          <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
            <Btn onClick={() => { setSubmitted(null); setForm({ issue_type: 'no_signal', description: '', location: '' }); }}>
              Report Another
            </Btn>
            <Btn variant="secondary" onClick={() => navigate('/my-tickets')}>
              View My Tickets
            </Btn>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fade-in">
      <PageHeader title="Report Network Issue" subtitle="Submit a new fault complaint" />

      <div style={{ maxWidth: 560 }}>
        <div style={{
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)', padding: 28,
          boxShadow: 'var(--shadow-card)',
        }}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>

            <Select label="Issue Type" value={form.issue_type} onChange={set('issue_type')}>
              {ISSUE_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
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
              placeholder="Describe the issue in detail — when it started, what devices are affected, any error messages..."
              value={form.description}
              onChange={set('description')}
              required
              style={{ minHeight: 120 }}
            />

            {/* Issue type hints */}
            <div style={{
              background: 'var(--bg-panel)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-sm)', padding: '10px 14px',
              fontSize: '0.73rem', color: 'var(--text-muted)',
            }}>
              <span style={{ color: 'var(--amber)' }}>ℹ</span>{' '}
              {form.issue_type === 'no_signal' && 'No signal issues are treated as P1 — our team will respond within 2 hours.'}
              {form.issue_type === 'slow_internet' && 'Provide your average speed test results if possible (Mbps).'}
              {form.issue_type === 'call_drop' && 'Include the time and number of drops to help our engineers diagnose.'}
              {form.issue_type === 'other' && 'Please be as specific as possible in the description.'}
            </div>

            <div style={{ display: 'flex', gap: 10, paddingTop: 4 }}>
              <Btn type="submit" loading={loading}>Submit Ticket</Btn>
              <Btn type="button" variant="secondary" onClick={() => navigate('/dashboard')}>Cancel</Btn>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
