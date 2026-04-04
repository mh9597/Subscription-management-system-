import { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import api from '../services/api';

const EMPTY_FORM = { name: '', type: 'Service', salesPrice: '', costPrice: '', description: '' };
const EMPTY_VARIANT = { attribute: '', value: '', extraPrice: '' };

const PRODUCT_TYPES = ['Service', 'Physical', 'Digital', 'Subscription'];

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [variants, setVariants] = useState([]);
  const [variantForm, setVariantForm] = useState(EMPTY_VARIANT);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('All');

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isAdmin = user.role === 'admin';

  const load = async () => {
    try {
      const r = await api.get('/products');
      setProducts(r.data.data);
    } catch { setError('Failed to load products'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditProduct(null);
    setForm(EMPTY_FORM);
    setVariants([]);
    setVariantForm(EMPTY_VARIANT);
    setError('');
    setShowModal(true);
  };

  const openEdit = (p) => {
    setEditProduct(p);
    setForm({ name: p.name, type: p.type, salesPrice: p.salesPrice, costPrice: p.costPrice, description: p.description });
    setVariants(p.variants || []);
    setVariantForm(EMPTY_VARIANT);
    setError('');
    setShowModal(true);
  };

  const addVariantRow = () => {
    if (!variantForm.attribute || !variantForm.value) return;
    setVariants(prev => [...prev, { ...variantForm, id: `_new_${Date.now()}` }]);
    setVariantForm(EMPTY_VARIANT);
  };

  const removeVariant = (idx) => setVariants(prev => prev.filter((_, i) => i !== idx));

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      const newVariants = variants.filter(v => v.id?.startsWith('_new_'));
      if (editProduct) {
        await api.put(`/products/${editProduct.id}`, form);
        for (const v of newVariants) {
          await api.post(`/products/${editProduct.id}/variants`, { attribute: v.attribute, value: v.value, extraPrice: v.extraPrice });
        }
      } else {
        await api.post('/products', { ...form, variants: newVariants.map(v => ({ attribute: v.attribute, value: v.value, extraPrice: v.extraPrice })) });
      }
      setSuccess(editProduct ? 'Product updated!' : 'Product created!');
      setShowModal(false); load();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) { setError(err.response?.data?.message || 'Failed to save product'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try { await api.delete(`/products/${id}`); load(); setSuccess('Product deleted!'); setTimeout(() => setSuccess(''), 3000); }
    catch { setError('Cannot delete product'); }
  };

  const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

  const filtered = products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.description?.toLowerCase().includes(search.toLowerCase());
    const matchType = filterType === 'All' || p.type === filterType;
    return matchSearch && matchType;
  });

  const typeBadge = (t) => {
    const map = { Service: 'badge-purple', Physical: 'badge-green', Digital: 'badge-yellow', Subscription: 'badge-gray' };
    return <span className={`badge ${map[t] || 'badge-gray'}`}>{t}</span>;
  };

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <div className="page-container fade-in">
          <div className="page-header">
            <h1 className="page-title">📦 Products</h1>
            <p className="page-subtitle">Manage products and pricing variants.</p>
          </div>

          {error && <div className="alert alert-error">⚠️ {error}</div>}
          {success && <div className="alert alert-success">✅ {success}</div>}

          {/* Stats */}
          <div className="stats-grid" style={{ marginBottom: 20 }}>
            <div className="stat-card">
              <div className="stat-icon purple">📦</div>
              <div className="stat-value" style={{ fontSize: 28 }}>{products.length}</div>
              <div className="stat-label">Total Products</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon green">⚙️</div>
              <div className="stat-value" style={{ fontSize: 28 }}>{products.filter(p => p.type === 'Service').length}</div>
              <div className="stat-label">Services</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon yellow">🔀</div>
              <div className="stat-value" style={{ fontSize: 28 }}>{products.reduce((s, p) => s + (p.variants?.length || 0), 0)}</div>
              <div className="stat-label">Total Variants</div>
            </div>
          </div>

          <div className="toolbar">
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', flex: 1 }}>
              <div style={{ position: 'relative', flex: 1, maxWidth: 300 }}>
                <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>🔍</span>
                <input className="form-input" style={{ paddingLeft: 38 }} placeholder="Search products…" value={search} onChange={e => setSearch(e.target.value)} />
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                {['All', ...PRODUCT_TYPES].map(t => (
                  <button key={t} className={`btn btn-sm ${filterType === t ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setFilterType(t)}>{t}</button>
                ))}
              </div>
            </div>
            {isAdmin && (
              <button className="btn btn-primary" onClick={openCreate}>+ Add Product</button>
            )}
          </div>

          <div className="card">
            <div className="table-wrap">
              {loading ? <div className="loading"><div className="spinner" /> Loading products…</div>
                : filtered.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-state-icon">📦</div>
                    <div className="empty-state-text">{search ? 'No products match' : 'No products yet'}</div>
                    <div className="empty-state-sub">{isAdmin ? 'Add your first product.' : 'Products will appear here.'}</div>
                  </div>
                ) : (
                  <table>
                    <thead>
                      <tr><th>Product</th><th>Type</th><th>Sales Price</th><th>Cost Price</th><th>Variants</th><th>Description</th>{isAdmin && <th>Actions</th>}</tr>
                    </thead>
                    <tbody>
                      {filtered.map(p => (
                        <tr key={p.id}>
                          <td><span className="fw-700 text-primary">{p.name}</span></td>
                          <td>{typeBadge(p.type)}</td>
                          <td className="text-green fw-700">{fmt(p.salesPrice)}</td>
                          <td className="text-muted">{fmt(p.costPrice)}</td>
                          <td>
                            {p.variants?.length > 0
                              ? <span className="badge badge-purple">{p.variants.length} variant{p.variants.length !== 1 ? 's' : ''}</span>
                              : <span className="text-muted" style={{ fontSize: 12 }}>—</span>}
                          </td>
                          <td style={{ fontSize: 13, maxWidth: 200, color: 'var(--text-secondary)' }}>{p.description || '—'}</td>
                          {isAdmin && (
                            <td>
                              <div style={{ display: 'flex', gap: 8 }}>
                                <button className="btn btn-secondary btn-sm" onClick={() => openEdit(p)}>✏️ Edit</button>
                                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id)}>🗑</button>
                              </div>
                            </td>
                          )}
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
          <div className="modal" style={{ maxWidth: 620, maxHeight: '90vh', overflowY: 'auto' }}>
            <div className="modal-header">
              <span className="modal-title">{editProduct ? '✏️ Edit Product' : '➕ New Product'}</span>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {error && <div className="alert alert-error">{error}</div>}
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Product Name *</label>
                    <input className="form-input" placeholder="e.g. Analytics Suite" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Product Type</label>
                    <select className="form-select" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                      {PRODUCT_TYPES.map(t => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Sales Price (₹) *</label>
                    <input type="number" step="0.01" className="form-input" placeholder="1999" value={form.salesPrice} onChange={e => setForm({ ...form, salesPrice: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Cost Price (₹)</label>
                    <input type="number" step="0.01" className="form-input" placeholder="999" value={form.costPrice} onChange={e => setForm({ ...form, costPrice: e.target.value })} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <input className="form-input" placeholder="Brief product description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
                </div>

                {/* Variants section */}
                <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 16, marginTop: 8 }}>
                  <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12, color: 'var(--text-primary)' }}>🔀 Variants (optional)</div>
                  {variants.length > 0 && (
                    <table style={{ marginBottom: 12 }}>
                      <thead>
                        <tr><th>Attribute</th><th>Value</th><th>Extra Price</th><th></th></tr>
                      </thead>
                      <tbody>
                        {variants.map((v, i) => (
                          <tr key={v.id || i}>
                            <td>{v.attribute}</td>
                            <td>{v.value}</td>
                            <td className="text-green">+₹{Number(v.extraPrice || 0).toLocaleString('en-IN')}</td>
                            <td>
                              {(v.id?.startsWith('_new_') || !editProduct) && (
                                <button type="button" className="btn btn-danger btn-sm" onClick={() => removeVariant(i)}>✕</button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                  <div className="form-row" style={{ alignItems: 'flex-end' }}>
                    <div className="form-group mb-0">
                      <label className="form-label">Attribute</label>
                      <input className="form-input" placeholder="e.g. Brand" value={variantForm.attribute} onChange={e => setVariantForm({ ...variantForm, attribute: e.target.value })} />
                    </div>
                    <div className="form-group mb-0">
                      <label className="form-label">Value</label>
                      <input className="form-input" placeholder="e.g. Odoo" value={variantForm.value} onChange={e => setVariantForm({ ...variantForm, value: e.target.value })} />
                    </div>
                    <div className="form-group mb-0">
                      <label className="form-label">Extra Price (₹)</label>
                      <input type="number" className="form-input" placeholder="560" value={variantForm.extraPrice} onChange={e => setVariantForm({ ...variantForm, extraPrice: e.target.value })} />
                    </div>
                    <button type="button" className="btn btn-secondary btn-sm" style={{ marginBottom: 18 }} onClick={addVariantRow}>+ Add</button>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : editProduct ? '✅ Update Product' : '✅ Create Product'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
