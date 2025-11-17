
import React from 'react';

interface BarChartProps {
  data: { label: string; value: number; color: string }[];
}

const BarChart: React.FC<BarChartProps> = ({ data }) => {
  const maxValue = Math.max(...data.map(d => d.value));

  return (
    <div className="w-full p-4 space-y-4">
      {data.map((item, index) => (
        <div key={index} className="flex items-center">
          <div className="w-24 text-xs text-secondary truncate pr-2">{item.label}</div>
          <div className="flex-1 bg-gray-700/50 rounded-full h-4">
            <div
              className={`${item.color} h-4 rounded-full`}
              style={{ width: `${(item.value / maxValue) * 100}%`, transition: 'width 0.5s ease-out' }}
            />
          </div>
           <div className="w-20 text-xs text-primary font-semibold text-right pl-2">
            {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact' }).format(item.value)}
           </div>
        </div>
      ))}
    </div>
  );
};

export default BarChart;