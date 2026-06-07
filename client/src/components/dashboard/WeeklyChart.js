import React, { useState } from 'react';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip);

export default function WeeklyChart({ data, currency }) {
  const [period, setPeriod] = useState('Week');
  const maxVal = Math.max(...(data.map(d => d.total) || [0]));

  const chartData = {
    labels: data.map(d => d.day),
    datasets: [{
      data: data.map(d => d.total),
      backgroundColor: data.map(d => d.total === maxVal && maxVal > 0 ? '#9FE1CB' : '#E8E7E1'),
      borderRadius: 8,
      borderSkipped: false,
    }]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { callbacks: { label: ctx => ` ${currency}${ctx.raw.toLocaleString()}` } }
    },
    scales: {
      x: { grid: { display: false }, border: { display: false }, ticks: { color: '#999', font: { size: 11, family: 'DM Sans' } } },
      y: { grid: { color: '#F0EFE9' }, border: { display: false }, ticks: { color: '#999', font: { size: 11 }, callback: v => `${currency}${v}` } }
    }
  };

  const total = data.reduce((s, d) => s + d.total, 0);

  return (
    <div>
      <div className="section-header">
        <div>
          <div className="section-title">Spending this week</div>
          <div className="section-sub">Total: {currency}{total.toLocaleString()}</div>
        </div>
        <div style={{ display: 'flex', gap: 4 }}>
          {['Week', 'Month', 'Year'].map(p => (
            <button key={p} onClick={() => setPeriod(p)}
              style={{ fontSize: 11, padding: '4px 10px', borderRadius: 8, border: '0.5px solid #E0DED8', background: period === p ? '#1A1A1A' : 'transparent', color: period === p ? '#fff' : '#888', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif' }}>
              {p}
            </button>
          ))}
        </div>
      </div>
      <div style={{ height: 170 }}>
        <Bar data={chartData} options={options} />
      </div>
    </div>
  );
}
