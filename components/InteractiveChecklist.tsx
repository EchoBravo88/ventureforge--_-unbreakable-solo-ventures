import React, { useState, useEffect } from 'react';
import { useVenture } from '../contexts/VentureContext';

interface InteractiveChecklistProps {
  items: string[];
  ventureId: string;
}

const PointFlash: React.FC = () => (
    <div className="absolute -top-2 -right-2 bg-orange-400 text-black text-xs font-bold px-2 py-0.5 rounded-full animate-ping-once">
        +10
    </div>
);

const InteractiveChecklist: React.FC<InteractiveChecklistProps> = ({ items, ventureId }) => {
  const { awardPoints } = useVenture();
  const storageKey = `checklist_${ventureId}`;
  const [checkedItems, setCheckedItems] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [lastChecked, setLastChecked] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(checkedItems));
  }, [checkedItems, storageKey]);

  const handleToggle = (item: string) => {
    const isChecking = !checkedItems.includes(item);
    
    setCheckedItems(prev =>
      isChecking ? [...prev, item] : prev.filter(i => i !== item)
    );

    if (isChecking) {
      awardPoints('COMPLETE_MILESTONE');
      setLastChecked(item);
      setTimeout(() => setLastChecked(null), 1000); // Animation duration
    }
  };
  
  const progress = (items.length > 0) ? (checkedItems.length / items.length) * 100 : 0;

  return (
    <div className="card-bg border border-color rounded-lg p-4">
      <h4 className="font-bold mb-1">90-Day Launch Plan</h4>
      <p className="text-xs text-secondary mb-4">Track your progress towards a Minimum Viable Launch.</p>
      
      <div className="w-full bg-background-tertiary rounded-full h-2 mb-4 border border-color">
          <div className="bg-accent-secondary h-full rounded-full" style={{ width: `${progress}%`, transition: 'width 0.3s ease-in-out' }}></div>
      </div>

      <div className="space-y-3">
        {items.map((item, index) => (
          <label key={index} className="relative flex items-center space-x-3 p-3 bg-background-tertiary rounded-md cursor-pointer hover:bg-white/5">
            <input
              type="checkbox"
              checked={checkedItems.includes(item)}
              onChange={() => handleToggle(item)}
              className="h-4 w-4 rounded bg-background-primary border-color text-accent-secondary focus:ring-accent-secondary"
            />
            <span className={`text-sm ${checkedItems.includes(item) ? 'text-secondary line-through' : 'text-primary'}`}>
              {item}
            </span>
            {lastChecked === item && <PointFlash />}
          </label>
        ))}
      </div>
      <style>{`
        @keyframes ping-once {
          0% { transform: scale(0.95); opacity: 1; }
          70% { transform: scale(1.25); opacity: 0.7; }
          100% { transform: scale(1.5); opacity: 0; }
        }
        .animate-ping-once {
            animation: ping-once 0.7s cubic-bezier(0, 0, 0.2, 1);
        }
      `}</style>
    </div>
  );
};

export default InteractiveChecklist;
