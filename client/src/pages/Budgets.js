import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import './Budgets.css';

const CATEGORIES = ['Food', 'Transport', 'Shopping', 'Health', 'Entertainment', 'Education', 'Bills', 'Other'];
const CAT_COLORS = { Food:'#1A1A1A', Transport:'#9FE1CB', Shopping:'#FAC775', Health:'#F5C4B3', Entertainment:'#FAC775', Education:'#B5D4F4', Bills:'#C0DD97', Other:'#B4B2A9' };
const CAT_EMOJI = { Food:'🍜', Transport:'🚌', Shopping:'🛍', Health:'💊', Entertainment:'🎬', Education:'📚', Bills:'📄', Other:'📦' };

export default function Budgets() {
  const { user } = useAuth();
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ category: 'Food', limit: '' });
  const [saving, setSaving] = useState(false);
  const now = new Date();
  const [month] = useState(now.getMonth() + 1);
  const [year] = useState(now.getFullYear());
  const currency = user?.currency || '₹';

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/budgets?month=${month}&year=${year}`);
      setBudgets(res.data.budgets);
    } catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  }, [month, year]);

  useEffect(() => { fetch(); }, [fetch]);

  const handleSave = async () => {
    if (!form.limit || isNaN(form.limit)) return toast.error('Enter valid amount');
    setSaving(true);
    try {
      await api.post('/budgets', { category: form.category, limit: parseFloat(form.limit), month, year });
      toast.success('Budget saved');
      setForm({ category: 'Food', limit: '' });
      fetch();
    } catch { toast.error('Failed to save'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/budgets/${id}`);
      toast.success('Removed');
      fetch();
    } catch { toast.error('Failed'); }
  };

  const totalBudget = budgets.reduce((s, b) => s + b.limit, 0);
  const totalSpent = budgets.reduce((s, b) => s + b.spent, 0);

  return (
    <div className="budgets-page fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Budgets</h1>
          <p className="page-sub">Set limits per category for this month</p>
        </div>
      </div>

      <div className="budgets-grid">
        <div className="left">
          <div className="card set-budget-card">
            <div className="section-title" style={{ marginBottom: 14 }}>Set Category Budget</div>
            <div className="modal-field">
              <label>Category</label>
              <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                {CATEGORIES.map(c => <option key={c}>{CAT_EMOJI[c]} {c}</option>)}
              </select>
            </div>
            <div className="modal-field">
              <label>Monthly Limit ({currency})</label>
              <input type="number" value={form.limit} onChange={e => setForm(f => ({ ...f, limit: e.target.value }))} placeholder="e.g. 5000" min="0" />
            </div>
            <button className="btn btn-dark" style={{ width: '100%', justifyContent: 'center' }} onClick={handleSave} disabled={saving}>
              {saving ? 'Saving...' : 'Save Budget'}
            </button>
          </div>

          <div className="card">
            <div className="section-header">
              <div className="section-title">Overview</div>
            </div>
            <div className="overview-stat">
              <span>Total budgeted</span>
              <span className="mono">{currency}{totalBudget.toLocaleString()}</span>
            </div>
            <div className="overview-stat">
              <span>Total spent</span>
              <span className="mono" style={{ color: '#E24B4A' }}>{currency}{totalSpent.toFixed(0)}</span>
            </div>
            <div className="overview-stat">
              <span>Remaining</span>
              <span className="mono" style={{ color: '#639922' }}>{currency}{Math.max(0, totalBudget - totalSpent).toFixed(0)}</span>
            </div>
          </div>
        </div>

        <div className="right">
          {loading ? <div className="card" style={{ padding: 40, textAlign: 'center', color: '#999' }}>Loading...</div> :
            budgets.length === 0 ? (
              <div className="card" style={{ padding: 40, textAlign: 'center', color: '#999', fontSize: 13 }}>
                No budgets set for this month. Add one on the left.
              </div>
            ) : (
              budgets.map(b => (
                <div key={b._id} className="card budget-item">
                  <div className="budget-item-header">
                    <div className="budget-cat-label">
                      <span className="budget-emoji">{CAT_EMOJI[b.category]}</span>
                      <span className="budget-cat-name">{b.category}</span>
                      {b.percentage > 90 && <span className="alert-badge">⚠ Over limit</span>}
                    </div>
                    <button className="icon-btn danger" onClick={() => handleDelete(b._id)}><i className="ti ti-trash" /></button>
                  </div>
                  <div className="budget-amounts">
                    <span className="mono" style={{ color: b.percentage > 90 ? '#E24B4A' : '#1A1A1A' }}>{currency}{b.spent.toFixed(0)}</span>
                    <span style={{ color: '#999' }}> / {currency}{b.limit}</span>
                    <span style={{ marginLeft: 'auto', fontSize: 12, color: '#999' }}>{b.percentage}%</span>
                  </div>
                  <div className="budget-bar-wrap">
                    <div className="budget-bar-fill" style={{ width: `${Math.min(b.percentage, 100)}%`, background: b.percentage > 90 ? '#E24B4A' : CAT_COLORS[b.category] || '#9FE1CB' }} />
                  </div>
                  <div style={{ fontSize: 11, color: b.remaining >= 0 ? '#639922' : '#E24B4A', marginTop: 6 }}>
                    {b.remaining >= 0 ? `${currency}${b.remaining.toFixed(0)} remaining` : `Over by ${currency}${Math.abs(b.remaining).toFixed(0)}`}
                  </div>
                </div>
              ))
            )
          }
        </div>
      </div>
    </div>
  );
}
