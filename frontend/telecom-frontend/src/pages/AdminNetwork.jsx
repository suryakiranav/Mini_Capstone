import React, { useEffect, useState } from 'react';
import networkApi from '../api/networkApi';
import PageHeader from '../components/ui/PageHeader';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import { Input, Select, Btn } from '../components/ui/FormField';
import Spinner from '../components/ui/Spinner';
import { useToast } from '../components/ui/Toast';

const STATUS_COLORS = { active: 'var(--green)', down: 'var(--red)', maintenance: 'var(--amber)' };

function fmt(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
}

export default function AdminNetwork() {
  const [nodes, setNodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [editNode, setEditNode] = useState(null);
  const [form, setForm] = useState({ tower_id: '', location: '', status: 'active' });
  const [saving, setSaving] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');
  const toast = useToast();

  const load = () => {
    setLoading(true);
    networkApi.getAll().then(setNodes).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const handleAdd = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await networkApi.create(form);
      toast('Tower added successfully!', 'success');
      setShowAdd(false);
      setForm({ tower_id: '', location: '', status: 'active' });
      load();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await networkApi.update(editNode.id, { status: form.status, location: form.location });
      toast('Tower updated!', 'success');
      setEditNode(null);
      load();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (node) => {
    if (!window.confirm(`Delete tower ${node.tower_id}?`)) return;
    try {
      await networkApi.delete(node.id);
      toast('Tower removed', 'success');
      load();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const openEdit = (node) => {
    setForm({ tower_id: node.tower_id, location: node.location, status: node.status });
    setEditNode(node);
  };

  const filtered = filterStatus === 'all' ? nodes : nodes.filter((n) => n.status === filterStatus);
  const counts = { all: nodes.length, active: nodes.filter((n) => n.status === 'active').length, down: nodes.filter((n) => n.status === 'down').length, maintenance: nodes.filter((n) => n.status === 'maintenance').length };

  return (
    <div className="fade-in">
      <PageHeader
        title="Network Nodes"
        subtitle="Manage towers & infrastructure status"
        actions={<Btn onClick={() => { setForm({ tower_id: '', location: '', status: 'active' }); setShowAdd(true); }}>⊕ Add Tower</Btn>}
      />

      {/* Status filter */}
      <div className="fade-in-delay-1" style={{ display: 'flex', gap: 6, marginBottom: 20 }}>
        {['all', 'active', 'down', 'maintenance'].map((s) => {
          const active = filterStatus === s;
          const color = STATUS_COLORS[s] || 'var(--amber)';
          return (
            <button key={s} onClick={() => setFilterStatus(s)} style={{
              display: 'flex', alignItems: 'center', gap: 7, padding: '6px 14px',
              background: active ? `${color}15` : 'var(--bg-card)',
              border: active ? `1px solid ${color}60` : '1px solid var(--border)',
              borderRadius: 'var(--radius-sm)',
              color: active ? color : 'var(--text-secondary)',
              fontFamily: 'var(--font-mono)', fontSize: '0.75rem',
              cursor: 'pointer', letterSpacing: '0.05em', textTransform: 'uppercase',
              transition: 'all 0.15s',
            }}>
              {s}
              <span style={{
                background: active ? color : 'var(--border)', color: active ? '#000' : 'var(--text-muted)',
                borderRadius: 10, padding: '1px 6px', fontSize: '0.65rem', fontWeight: 700,
              }}>{counts[s]}</span>
            </button>
          );
        })}
      </div>

      {/* Grid */}
      <div className="fade-in-delay-2">
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}><Spinner size={28} /></div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px 20px', color: 'var(--text-muted)', fontSize: '0.8rem', border: '1px dashed var(--border)', borderRadius: 'var(--radius-md)' }}>
            <div style={{ fontSize: 32, marginBottom: 10, opacity: 0.3 }}>⬡</div>
            No towers found
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 14 }}>
            {filtered.map((node) => {
              const color = STATUS_COLORS[node.status] || 'var(--amber)';
              return (
                <div key={node.id} style={{
                  background: 'var(--bg-card)', borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border)',
                  borderTop: `2px solid ${color}`,
                  padding: '16px 18px',
                  boxShadow: 'var(--shadow-card)',
                  position: 'relative', overflow: 'hidden',
                }}>
                  <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 50, background: `linear-gradient(to bottom, ${color}0a, transparent)`, pointerEvents: 'none' }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                    <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)' }}>
                      {node.tower_id}
                    </span>
                    <Badge label={node.status} dot />
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: 4 }}>
                    📍 {node.location}
                  </div>
                  <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginBottom: 14 }}>
                    Updated: {fmt(node.last_updated)}
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <Btn variant="secondary" style={{ flex: 1, padding: '5px 8px', fontSize: '0.72rem' }} onClick={() => openEdit(node)}>
                      Edit
                    </Btn>
                    <Btn variant="danger" style={{ padding: '5px 10px', fontSize: '0.72rem' }} onClick={() => handleDelete(node)}>
                      ✕
                    </Btn>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add Modal */}
      {showAdd && (
        <Modal title="Register New Tower" onClose={() => setShowAdd(false)}>
          <form onSubmit={handleAdd} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <Input label="Tower ID" placeholder="TWR001" value={form.tower_id} onChange={set('tower_id')} required />
            <Input label="Location" placeholder="Anna Nagar, Chennai" value={form.location} onChange={set('location')} required />
            <Select label="Initial Status" value={form.status} onChange={set('status')}>
              <option value="active">Active</option>
              <option value="down">Down</option>
              <option value="maintenance">Maintenance</option>
            </Select>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 4 }}>
              <Btn variant="secondary" type="button" onClick={() => setShowAdd(false)}>Cancel</Btn>
              <Btn type="submit" loading={saving}>Add Tower</Btn>
            </div>
          </form>
        </Modal>
      )}

      {/* Edit Modal */}
      {editNode && (
        <Modal title={`Edit Tower — ${editNode.tower_id}`} onClose={() => setEditNode(null)}>
          <form onSubmit={handleUpdate} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <Input label="Location" value={form.location} onChange={set('location')} required />
            <Select label="Status" value={form.status} onChange={set('status')}>
              <option value="active">Active</option>
              <option value="down">Down</option>
              <option value="maintenance">Maintenance</option>
            </Select>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 4 }}>
              <Btn variant="secondary" type="button" onClick={() => setEditNode(null)}>Cancel</Btn>
              <Btn type="submit" loading={saving}>Save Changes</Btn>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
