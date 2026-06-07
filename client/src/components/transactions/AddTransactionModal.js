import React, { useState } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import './Modal.css';

const CATEGORIES = ['Food', 'Transport', 'Shopping', 'Health', 'Entertainment', 'Education', 'Bills', 'Other'];

export default function AddTransactionModal({ onClose, onSaved, prefill }) {
  const [form, setForm] = useState({
    title: prefill?.title || '',
    amount: prefill?.amount || '',
    type: prefill?.type || 'expense',
    category: prefill?.category || 'Food',
    note: prefill?.note || '',
    date: prefill?.date ? new Date(prefill.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]
  });
  const [loading, setLoading] = useState(false);

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const handleSubmit = async () => {
    if (!form.title.trim()) return toast.error('Title required');
    if (!form.amount || isNaN(form.amount)) return toast.error('Valid amount required');
    setLoading(true);
    try {
      if (prefill?._id) {
        await api.put(`/transactions/${prefill._id}`, { ...form, amount: parseFloat(form.amount) });
        toast.success('Transaction updated');
      } else {
        await api.post('/transactions', { ...form, amount: parseFloat(form.amount) });
        toast.success('Transaction added');
      }
      onSaved();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to save');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box fade-in">
        <div className="modal-header">
          <span className="modal-title">{prefill?._id ? 'Edit' : 'Add'} Transaction</span>
          <button className="modal-close" onClick={onClose}><i className="ti ti-x" /></button>
        </div>

        <div className="type-toggle">
          {['expense', 'income'].map(t => (
            <button key={t} className={`type-btn ${form.type === t ? 'active' : ''}`} onClick={() => set('type', t)}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        <div className="modal-field">
          <label>Description</label>
          <input value={form.title} onChange={e => set('title', e.target.value)} placeholder="e.g. Lunch at canteen" />
        </div>
        <div className="modal-row">
          <div className="modal-field">
            <label>Amount (₹)</label>
            <input type="number" value={form.amount} onChange={e => set('amount', e.target.value)} placeholder="0.00" min="0" step="0.01" />
          </div>
          <div className="modal-field">
            <label>Date</label>
            <input type="date" value={form.date} onChange={e => set('date', e.target.value)} />
          </div>
        </div>
        <div className="modal-field">
          <label>Category</label>
          <select value={form.category} onChange={e => set('category', e.target.value)}>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div className="modal-field">
          <label>Note (optional)</label>
          <input value={form.note} onChange={e => set('note', e.target.value)} placeholder="Add a note..." />
        </div>

        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-dark" onClick={handleSubmit} disabled={loading}>
            {loading ? 'Saving...' : (prefill?._id ? 'Update' : 'Save Transaction')}
          </button>
        </div>
      </div>
    </div>
  );
}
