
import React from 'react';
import { Venture } from '../types';

interface VentureSelectorProps {
  ventures: Venture[];
  selectedVentures: Venture[];
  onSelectionChange: (venture: Venture) => void;
}

const VentureSelector: React.FC<VentureSelectorProps> = ({ ventures, selectedVentures, onSelectionChange }) => {
  const isSelected = (venture: Venture) => selectedVentures.some(v => v.id === venture.id);

  return (
    <div className="card-bg border border-color rounded-lg p-4">
      <h3 className="font-bold text-lg mb-4">Select Ventures to Compare</h3>
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {ventures.map(venture => (
          <button
            key={venture.id}
            onClick={() => onSelectionChange(venture)}
            className={`w-full text-left p-3 rounded-md border transition-colors ${
              isSelected(venture)
                ? 'bg-accent/20 border-accent'
                : 'bg-background-tertiary border-color hover:border-white/50'
            }`}
          >
            <p className="font-semibold text-primary">{venture.ventureName}</p>
            <p className="text-xs text-secondary">{venture.tagline}</p>
          </button>
        ))}
      </div>
       <p className="text-xs text-secondary mt-3 text-center">
            {selectedVentures.length} / 3 selected.
       </p>
    </div>
  );
};

export default VentureSelector;