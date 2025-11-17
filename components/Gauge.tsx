
import React, { useState, useEffect, ReactNode } from 'react';

interface GaugeProps {
  value: number;
  label: ReactNode;
}

const Gauge: React.FC<GaugeProps> = ({ value, label }) => {
  const [displayValue, setDisplayValue] = useState(0);
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (displayValue / 100) * circumference;

  useEffect(() => {
    let animationFrameId: number;
    const animateValue = (timestamp: number) => {
      if (displayValue < value) {
        setDisplayValue(prev => Math.min(prev + value / 60, value)); // Animate over ~60 frames
        animationFrameId = requestAnimationFrame(animateValue);
      } else if (displayValue > value) {
        setDisplayValue(value);
      }
    };
    animationFrameId = requestAnimationFrame(animateValue);
    return () => cancelAnimationFrame(animationFrameId);
  }, [value, displayValue]);

  return (
    <div className="flex flex-col items-center justify-center p-4">
      <div className="relative w-40 h-40">
        <svg className="w-full h-full" viewBox="0 0 140 140">
          {/* Background circle */}
          <circle
            className="text-[#30363D]"
            stroke="currentColor"
            strokeWidth="12"
            fill="transparent"
            r={radius}
            cx="70"
            cy="70"
          />
          {/* Foreground circle */}
          <circle
            className="text-accent"
            stroke="currentColor"
            strokeWidth="12"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            fill="transparent"
            r={radius}
            cx="70"
            cy="70"
            style={{
              transform: 'rotate(-90deg)',
              transformOrigin: '50% 50%',
              transition: 'stroke-dashoffset 0.05s linear'
            }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-bold text-primary">{Math.round(displayValue)}</span>
          <span className="text-xs font-medium text-secondary">/ 100</span>
        </div>
      </div>
      <p className="mt-3 text-sm font-semibold text-secondary uppercase tracking-wider">{label}</p>
    </div>
  );
};

export default Gauge;