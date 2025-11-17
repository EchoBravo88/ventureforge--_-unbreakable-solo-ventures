
import React from 'react';

interface RadarChartData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
  }[];
}

interface VentureRadarChartProps {
  data: RadarChartData;
}

const VentureRadarChart: React.FC<VentureRadarChartProps> = ({ data }) => {
  const size = 200;
  const center = size / 2;
  const numSides = data.labels.length;
  const angleSlice = (Math.PI * 2) / numSides;
  const radius = center * 0.75;

  const points = data.datasets[0].data.map((value, i) => {
    const angle = angleSlice * i - Math.PI / 2;
    const x = center + radius * (value / 100) * Math.cos(angle);
    const y = center + radius * (value / 100) * Math.sin(angle);
    return `${x},${y}`;
  });

  const axisPoints = Array.from({ length: numSides }).map((_, i) => {
    const angle = angleSlice * i - Math.PI / 2;
    const x = center + radius * Math.cos(angle);
    const y = center + radius * Math.sin(angle);
    return { x, y };
  });

  const labelPoints = Array.from({ length: numSides }).map((_, i) => {
    const angle = angleSlice * i - Math.PI / 2;
    const labelRadius = radius * 1.25;
    const x = center + labelRadius * Math.cos(angle);
    let y = center + labelRadius * Math.sin(angle);
    if(i === 0) y -= 5; // Adjust top label
    if(i === 2 || i === 3) y += 5; // Adjust bottom labels
    return { x, y };
  });

  return (
    <svg width="100%" height="100%" viewBox={`0 0 ${size} ${size}`}>
      {/* Grid lines */}
      {[...Array(4)].map((_, i) => (
        <polygon
          key={i}
          points={axisPoints.map(p => `${center + (p.x - center) * ((i + 1) / 4)},${center + (p.y - center) * ((i + 1) / 4)}`).join(' ')}
          fill="none"
          stroke="var(--radar-grid)"
          strokeWidth="1"
        />
      ))}

      {/* Axis lines */}
      {axisPoints.map((p, i) => (
        <line
          key={i}
          x1={center}
          y1={center}
          x2={p.x}
          y2={p.y}
          stroke="var(--radar-grid)"
          strokeWidth="1"
        />
      ))}

      {/* Data shape */}
      <polygon
        points={points.join(' ')}
        fill="var(--radar-fill)"
        stroke="var(--radar-stroke)"
        strokeWidth="2"
      />

      {/* Labels */}
      {data.labels.map((label, i) => (
        <text
          key={label}
          x={labelPoints[i].x}
          y={labelPoints[i].y}
          fill="var(--text-secondary)"
          fontSize="10"
          fontWeight="500"
          textAnchor="middle"
          dominantBaseline="middle"
        >
          {label}
        </text>
      ))}
    </svg>
  );
};

export default VentureRadarChart;