import React from "react";
import "./StatCard.css";

// Converts an array of numbers into SVG polyline points scaled to viewBox 120x30
function toSparkPoints(data) {
  if (!data || data.length < 2) return null;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const step = 120 / (data.length - 1);
  return data
    .map((val, i) => {
      const x = i * step;
      const y = 28 - ((val - min) / range) * 24; // 28 to 4, leaving 2px padding
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
}

export default function StatCard({
  label,
  value,
  badge,
  badgeType,
  dark,
  valueColor,
  sparkData,
}) {
  const badgeClass =
    {
      up: "badge-up",
      down: "badge-down",
      good: "badge-good",
      warn: "badge-warn",
      over: "badge-over",
    }[badgeType] || "badge-good";

  const points = toSparkPoints(sparkData);
  const strokeColor = dark
    ? "#9FE1CB"
    : badgeType === "up" || badgeType === "over"
      ? "#E24B4A"
      : "#639922";

  return (
    <div className={`stat-card${dark ? " stat-card-dark" : ""}`}>
      <div className="stat-top">
        <span className={`stat-label${dark ? " dark" : ""}`}>{label}</span>
        <span className={`stat-badge ${badgeClass}`}>{badge}</span>
      </div>
      <div
        className="stat-value mono"
        style={{ color: valueColor || (dark ? "#fff" : "#1A1A1A") }}
      >
        {value}
      </div>
      <svg
        className="sparkline"
        viewBox="0 0 120 30"
        preserveAspectRatio="none"
      >
        {points ? (
          <polyline
            points={points}
            fill="none"
            stroke={strokeColor}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : (
          <line
            x1="0"
            y1="20"
            x2="120"
            y2="20"
            stroke={strokeColor}
            strokeWidth="1.5"
            strokeDasharray="4 3"
            opacity="0.3"
          />
        )}
      </svg>
    </div>
  );
}
