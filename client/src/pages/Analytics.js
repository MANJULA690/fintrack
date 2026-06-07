import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { Bar, Line, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Tooltip, Legend, Filler } from 'chart.js';
import './Analytics.css';

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Tooltip, Legend, Filler);

const CAT_COLORS = ['#1A1A1A','#9FE1CB','#FAC775','#F5C4B3','#D3D1C7','#B5D4F4','#C0DD97','#B4B2A9'];

export default function Analytics() {
  const { user } = useAuth();
  const [weekly, setWeekly] = useState([]);
  const [categories, setCategories] = useState([]);
  const [trend, setTrend] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const now = new Date();
  const [month] = useState(now.getMonth() + 1);
  const [year] = useState(now.getFullYear());
  const currency = user?.currency || '₹';

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const [w, c, t, s] = await Promise.all([
        api.get(`/analytics/weekly?month=${month}&year=${year}`),
        api.get(`/analytics/by-category?month=${month}&year=${year}`),
        api.get('/analytics/trend?months=6'),
        api.get(`/analytics/summary?month=${month}&year=${year}`),
      ]);
      setWeekly(w.data.data);
      setCategories(c.data.data);
      setTrend(t.data.data);
      setSummary(s.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [month, year]);

  useEffect(() => { fetch(); }, [fetch]);

  const weeklyChartData = {
    labels: weekly.map(d => d.day),
    datasets: [{
      label: 'Spending',
      data: weekly.map(d => d.total),
      backgroundColor: '#1A1A1A',
      borderRadius: 8,
      borderSkipped: false,
    }]
  };

  const donutData = {
    labels: categories.map(d => d.category),
    datasets: [{
      data: categories.map(d => d.total),
      backgroundColor: CAT_COLORS,
      borderWidth: 0,
    }]
  };

  const trendData = {
    labels: trend.map(d => d.label),
    datasets: [{
      label: 'Monthly Spend',
      data: trend.map(d => d.total),
      borderColor: '#1A1A1A',
      backgroundColor: 'rgba(26,26,26,0.05)',
      fill: true,
      tension: 0.4,
      pointBackgroundColor: '#1A1A1A',
      pointRadius: 4,
    }]
  };

  const chartOpts = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => ` ${currency}${ctx.raw?.toLocaleString()}` } } },
    scales: {
      x: { grid: { display: false }, border: { display: false }, ticks: { color: '#999', font: { size: 11 } } },
      y: { grid: { color: '#F0EFE9' }, border: { display: false }, ticks: { color: '#999', font: { size: 11 }, callback: v => `${currency}${v}` } }
    }
  };

  if (loading) return <div className="page-loading"><div className="loading-spinner" /></div>;

  return (
    <div className="analytics-page fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Analytics</h1>
          <p className="page-sub">Deep dive into your spending patterns</p>
        </div>
      </div>

      <div className="analytics-stats">
        {[
          { label: 'Total Expense', val: `${currency}${(summary?.totalExpense || 0).toLocaleString()}`, color: '#E24B4A' },
          { label: 'Total Income', val: `${currency}${(summary?.totalIncome || 0).toLocaleString()}`, color: '#639922' },
          { label: 'Net Balance', val: `${currency}${(summary?.balance || 0).toLocaleString()}`, color: summary?.balance >= 0 ? '#639922' : '#E24B4A' },
          { label: 'vs Last Month', val: `${summary?.changeFromLastMonth > 0 ? '+' : ''}${summary?.changeFromLastMonth || 0}%`, color: summary?.changeFromLastMonth > 0 ? '#E24B4A' : '#639922' },
        ].map(s => (
          <div key={s.label} className="card analytics-stat">
            <div style={{ fontSize: 11, color: '#999', marginBottom: 6 }}>{s.label}</div>
            <div className="mono" style={{ fontSize: 20, fontWeight: 600, color: s.color }}>{s.val}</div>
          </div>
        ))}
      </div>

      <div className="analytics-grid">
        <div className="card">
          <div className="section-header"><div className="section-title">Day-wise Spending (This Month)</div></div>
          <div style={{ height: 200 }}><Bar data={weeklyChartData} options={chartOpts} /></div>
        </div>

        <div className="card">
          <div className="section-header"><div className="section-title">Category Breakdown</div></div>
          {categories.length === 0
            ? <div style={{ textAlign: 'center', padding: 40, color: '#999', fontSize: 13 }}>No data</div>
            : <div style={{ height: 200 }}><Doughnut data={donutData} options={{ responsive: true, maintainAspectRatio: false, cutout: '65%', plugins: { legend: { position: 'right', labels: { font: { size: 11, family: 'DM Sans' }, color: '#555', boxWidth: 10 } }, tooltip: { callbacks: { label: ctx => ` ${ctx.label}: ${currency}${ctx.raw?.toLocaleString()} (${categories[ctx.dataIndex]?.percentage}%)` } } } }} /></div>
          }
        </div>

        <div className="card span-2">
          <div className="section-header"><div className="section-title">6-Month Spend Trend</div></div>
          {trend.length === 0
            ? <div style={{ textAlign: 'center', padding: 40, color: '#999', fontSize: 13 }}>Not enough data yet</div>
            : <div style={{ height: 200 }}><Line data={trendData} options={chartOpts} /></div>
          }
        </div>

        {categories.length > 0 && (
          <div className="card span-2">
            <div className="section-header"><div className="section-title">Category Details</div></div>
            <table className="txn-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Transactions</th>
                  <th>Total Spent</th>
                  <th>Share</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((c, i) => (
                  <tr key={c.category}>
                    <td><div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ width: 10, height: 10, borderRadius: 2, background: CAT_COLORS[i], display: 'inline-block' }} />
                      <span style={{ fontSize: 13, fontWeight: 500 }}>{c.category}</span>
                    </div></td>
                    <td style={{ fontSize: 13, color: '#888' }}>{c.count}</td>
                    <td className="mono" style={{ fontSize: 13, fontWeight: 600 }}>{currency}{c.total.toLocaleString()}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ flex: 1, height: 6, background: '#F0EFE9', borderRadius: 3, overflow: 'hidden' }}>
                          <div style={{ width: `${c.percentage}%`, height: '100%', background: CAT_COLORS[i], borderRadius: 3 }} />
                        </div>
                        <span style={{ fontSize: 11, color: '#888', width: 30 }}>{c.percentage}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
