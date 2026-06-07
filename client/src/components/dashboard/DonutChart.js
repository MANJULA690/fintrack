import React from 'react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip } from 'chart.js';

ChartJS.register(ArcElement, Tooltip);

const CAT_COLORS = {
  Food: '#1A1A1A', Transport: '#9FE1CB', Shopping: '#D3D1C7',
  Health: '#F5C4B3', Entertainment: '#FAC775', Education: '#B5D4F4',
  Bills: '#C0DD97', Other: '#B4B2A9'
};

export default function DonutChart({ data, currency }) {
  if (!data?.length) return (
    <div>
      <div className="section-header"><div className="section-title">By Category</div></div>
      <div style={{ textAlign: 'center', padding: '30px 0', color: '#999', fontSize: 13 }}>No expenses yet</div>
    </div>
  );

  const chartData = {
    labels: data.map(d => d.category),
    datasets: [{
      data: data.map(d => d.total),
      backgroundColor: data.map(d => CAT_COLORS[d.category] || '#B4B2A9'),
      borderWidth: 0, hoverOffset: 4
    }]
  };

  const options = {
    responsive: true, maintainAspectRatio: false, cutout: '72%',
    plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => ` ${ctx.label}: ${currency}${ctx.raw.toLocaleString()} (${data[ctx.dataIndex]?.percentage}%)` } } }
  };

  return (
    <div>
      <div className="section-header">
        <div className="section-title">By Category</div>
      </div>
      <div style={{ height: 150 }}><Doughnut data={chartData} options={options} /></div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
        {data.map(d => (
          <span key={d.category} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#888' }}>
            <span style={{ width: 8, height: 8, borderRadius: 2, background: CAT_COLORS[d.category] || '#B4B2A9', display: 'inline-block' }} />
            {d.category} {d.percentage}%
          </span>
        ))}
      </div>
    </div>
  );
}
