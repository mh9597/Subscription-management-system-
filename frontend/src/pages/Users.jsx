import { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import api from '../services/api';

const EMPTY = { name: '', email: '', password: '', role: 'internal' };

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
  const isAdmin = currentUser.role === 'admin';

  const load = async () => {
    try {
      const r = await api.get('/users');
      setUsers(r.data.data);
    } catch { setError('Failed to load users'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditUser(null); setForm(EMPTY); setError(''); setShowModal(true); };
  const openEdit = (u) => { setEditUser(u); setForm({ name: u.name, email: u.email, password: '', role: u.role }); setError(''); setShowModal(true); };

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      if (editUser) {
        const payload = { ...form };
        if (!payload.password) delete payload.password; // Don't update password if empty
        await api.put(`/users/${editUser.id}`, payload);
      } else {
        await api.post('/users', form);
      }
      setSuccess(editUser ? 'User updated!' : 'User created!');
      setShowModal(false); load();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) { setError(err.response?.data?.message || 'Failed to save user'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this user?')) return;
    try { await api.delete(`/users/${id}`); load(); setSuccess('User deleted!'); setTimeout(() => setSuccess(''), 3000); }
    catch (err) { setError(err.response?.data?.message || 'Cannot delete user'); }
  };

  // Only Admin is allowed to be here based on our links, but let's be safe.
  if (!isAdmin) {
    return (
      <div className="app-layout">
        <Sidebar />
        <div className="main-content">
          <div className="page-container" style={{ textAlign: 'center', marginTop: 100 }}>
            <h2>Access Denied</h2>
            <p>Only Administrators can manage Internal Users.</p>
          </div>
        </div>
      </div>
    );
  }

  const roleBadge = (role) => {
    const map = { admin: 'badge-purple', internal: 'badge-yellow', user: 'badge-gray' };
    const textMap = { admin: 'Admin', internal: 'Internal User', user: 'Portal User' };
    return <span className={`badge ${map[role]}`}>{textMap[role]}</span>;
  };

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <div className="page-container fade-in">
          <div className="page-header">
            <h1 className="page-title">🛡️ User Management</h1>
            <p className="page-subtitle">Manage internal staff and administrator accounts.</p>
          </div>

          {error && <div className="alert alert-error">⚠️ {error}</div>}
          {success && <div className="alert alert-success">✅ {success}</div>}

          <div className="toolbar">
            <div />
            <button className="btn btn-primary" onClick={openCreate}>+ Add Internal User</button>
          </div>

          <div className="card">
            <div className="table-wrap">
              {loading ? <div className="loading"><div className="spinner" /> Loading users…</div> : (
                <table>
                  <thead>
                    <tr><th>Name</th><th>Email</th><th>Role</th><th>Created At</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u.id}>
                        <td><span className="fw-700 text-primary">{u.name}</span> {currentUser.id === u.id && <span className="badge badge-success">You</span>}</td>
                        <td>{u.email}</td>
                        <td>{roleBadge(u.role)}</td>
                        <td className="text-muted" style={{ fontSize: 13 }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                        <td>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button className="btn btn-secondary btn-sm" onClick={() => openEdit(u)}>✏️</button>
                            {currentUser.id !== u.id && (
                              <button className="btn btn-danger btn-sm" onClick={() => handleDelete(u.id)}>🗑</button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal" style={{ maxWidth: 500 }}>
            <div className="modal-header">
              <span className="modal-title">{editUser ? '✏️ Edit User' : '➕ New User'}</span>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {error && <div className="alert alert-error">{error}</div>}
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input className="form-input" placeholder="John Doe" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Email Address *</label>
                  <input type="email" className="form-input" placeholder="john@company.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">{editUser ? 'New Password (leave blank to keep current)' : 'Password *'}</label>
                  <input type="password" minLength="9" className="form-input" placeholder="•••••••••" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required={!editUser} />
                  <small style={{ color: 'var(--text-muted)' }}>Must be &gt;8 chars, uppercase, lowercase, special char.</small>
                </div>
                <div className="form-group">
                  <label className="form-label">Role *</label>
                  <select className="form-select" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} required>
                    <option value="admin">Administrator</option>
                    <option value="internal">Internal User</option>
                    <option value="user">Portal User (Customer)</option>
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : editUser ? '✅ Update User' : '✅ Create User'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
