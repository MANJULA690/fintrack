import React from 'react';
import { useNavigate } from 'react-router-dom';

const CAT_COLORS = {
  Food: '#1A1A1A', Transport: '#9FE1CB', Shopping: '#FAC775',
  Health: '#F5C4B3', Entertainment: '#FAC775', Education: '#B5D4F4',
  Bills: '#C0DD97', Other: '#B4B2A9'
};

export default function BudgetProgress({ budgets, currency }) {
  const navigate = useNavigate();
  if (!budgets?.length) return (
    <div>
      <div className="section-header"><div className="section-title">Budget Progress</div></div>
      <div style={{ textAlign: 'center', padding: '20px 0', color: '#999', fontSize: 13 }}>
        <button onClick={() => navigate('/budgets')} style={{ background: 'none', border: 'none', color: '#9FE1CB', cursor: 'pointer', fontFamily: 'inherit', fontSize: 13 }}>Set up budgets</button>
      </div>
    </div>
  );

  return (
    <div>
      <div className="section-header">
        <div className="section-title">Budget Progress</div>
        <button className="see-all" onClick={() => navigate('/budgets')}>Manage</button>
      </div>
      {budgets.slice(0, 4).map(b => (
        <div key={b._id} style={{ marginBottom: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 5 }}>
            <span style={{ fontWeight: 500, color: '#1A1A1A' }}>{b.category}</span>
            <span style={{ color: b.percentage > 90 ? '#E24B4A' : '#999' }}>{currency}{b.spent.toFixed(0)} / {currency}{b.limit}</span>
          </div>
          <div style={{ height: 6, background: '#F0EFE9', borderRadius: 3, overflow: 'hidden' }}>
            <div style={{ height: '100%', borderRadius: 3, width: `${Math.min(b.percentage, 100)}%`, background: b.percentage > 90 ? '#E24B4A' : CAT_COLORS[b.category] || '#9FE1CB', transition: 'width 0.5s ease' }} />
          </div>
        </div>
      ))}
    </div>
  );
}
