import React from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const CAT_ICONS = {
  Food: 'ti-fork', Transport: 'ti-bus', Shopping: 'ti-shopping-bag',
  Health: 'ti-heart-rate-monitor', Entertainment: 'ti-device-tv',
  Education: 'ti-school', Bills: 'ti-file-invoice', Other: 'ti-tag'
};
const CAT_BG = {
  Food: '#F0EFE9', Transport: '#E1F5EE', Shopping: '#F1EFE8',
  Health: '#FAECE7', Entertainment: '#FAEEDA', Education: '#E6F1FB',
  Bills: '#EAF3DE', Other: '#F1EFE8'
};
const CAT_COLOR = {
  Food: '#1A1A1A', Transport: '#3B6D11', Shopping: '#5F5E5A',
  Health: '#D85A30', Entertainment: '#854F0B', Education: '#185FA5',
  Bills: '#3B6D11', Other: '#888'
};

export default function RecentTransactions({ transactions, currency, onAdd, onRefresh }) {
  const navigate = useNavigate();

  const handleDelete = async (id) => {
    try {
      await api.delete(`/transactions/${id}`);
      toast.success('Transaction deleted');
      onRefresh();
    } catch { toast.error('Failed to delete'); }
  };

  const formatDate = (date) => {
    const d = new Date(date);
    const today = new Date();
    if (d.toDateString() === today.toDateString()) return 'Today';
    const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1);
    if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  };

  return (
    <div>
      <div className="section-header">
        <div className="section-title">Recent Transactions</div>
        <button className="see-all" onClick={() => navigate('/transactions')}>See all</button>
      </div>
      {transactions.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '20px 0', color: '#999', fontSize: 13 }}>
          No transactions yet. <button onClick={onAdd} style={{ background: 'none', border: 'none', color: '#9FE1CB', cursor: 'pointer', fontFamily: 'inherit', fontSize: 13 }}>Add one</button>
        </div>
      ) : (
        transactions.map(t => (
          <div key={t._id} className="txn-row" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 0', borderBottom: '0.5px solid #F5F4F0' }}>
            <div style={{ width: 34, height: 34, borderRadius: 10, background: CAT_BG[t.category] || '#F0EFE9', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <i className={`ti ${CAT_ICONS[t.category] || 'ti-tag'}`} style={{ fontSize: 14, color: CAT_COLOR[t.category] || '#888' }} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 500, color: '#1A1A1A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t.title}</div>
              <div style={{ fontSize: 11, color: '#999', marginTop: 1 }}>{formatDate(t.date)}</div>
            </div>
            <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 6, background: CAT_BG[t.category] || '#F0EFE9', color: CAT_COLOR[t.category] || '#888' }}>{t.category}</span>
            <div style={{ fontSize: 13, fontWeight: 600, fontFamily: 'DM Mono, monospace', color: t.type === 'expense' ? '#E24B4A' : '#639922', whiteSpace: 'nowrap' }}>
              {t.type === 'expense' ? '-' : '+'}{currency}{t.amount.toLocaleString()}
            </div>
            <button onClick={() => handleDelete(t._id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#DDD', padding: 4, borderRadius: 6, fontSize: 14 }}
              onMouseEnter={e => e.target.style.color = '#E24B4A'} onMouseLeave={e => e.target.style.color = '#DDD'}>
              <i className="ti ti-trash" />
            </button>
          </div>
        ))
      )}
    </div>
  );
}
