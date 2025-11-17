import React from 'react';
import { useVenture } from '../contexts/VentureContext';
import { Bookmark, Search, Info } from 'lucide-react';

const ClaimedVenturesSidebar: React.FC = () => {
  const { claimedVentures } = useVenture();

  const getDaysRemaining = (lastActive?: number): number => {
    if (!lastActive) return 14;
    const now = Date.now();
    const elapsedMs = now - lastActive;
    const remainingMs = (14 * 24 * 60 * 60 * 1000) - elapsedMs;
    return Math.max(0, Math.ceil(remainingMs / (24 * 60 * 60 * 1000)));
  };

  const getStatusColor = (days: number): string => {
    if (days <= 3) return 'bg-red-500';
    if (days <= 7) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  return (
    <div className="card-bg border border-color rounded-lg p-4 h-full flex flex-col">
      <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
        <Bookmark size={18} className="text-secondary"/>
        Claimed Ventures
        <div className="tooltip">
          <Info size={14} className="text-secondary cursor-help"/>
          <span className="tooltip-text !w-72 !-ml-36">
            Claimed ventures are reserved for you for 14 days. Interact with them to reset the timer.
          </span>
        </div>
      </h3>

      <div className="relative mb-4">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary"/>
        <input
          type="text"
          placeholder="Filter claimed..."
          className="w-full bg-background-primary border border-color rounded-md pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-accent focus:outline-none"
        />
      </div>

      <div className="flex-grow space-y-3 overflow-y-auto pr-1">
        {claimedVentures.length > 0 ? (
          claimedVentures.map(venture => {
            const daysRemaining = getDaysRemaining(venture.lastActive);
            const statusColor = getStatusColor(daysRemaining);
            return (
              <div key={venture.id} className="p-3 rounded-lg bg-background-tertiary border border-color flex justify-between items-center">
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className={`w-8 h-8 rounded-md flex-shrink-0 flex items-center justify-center ${venture.categories.includes('AI/ML') ? 'bg-blue-500/20' : 'bg-green-500/20'}`}>
                     <span className="font-bold text-sm">{venture.ventureName.substring(0,1)}</span>
                  </div>
                  <div className="overflow-hidden">
                      <p className="font-semibold text-sm text-primary truncate">{venture.ventureName}</p>
                      <p className="text-xs text-secondary truncate">{venture.rarity}</p>
                  </div>
                </div>
                <div className="tooltip">
                  <div className={`w-3 h-3 rounded-full ${statusColor}`}></div>
                  <span className="tooltip-text !w-48 !ml-[-96px]">
                    {daysRemaining > 0 ? `${daysRemaining} days until expiration.` : `Expired.`}
                  </span>
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-center text-secondary py-16 border-2 border-dashed border-color rounded-lg h-full flex flex-col justify-center items-center">
            <p className="text-sm">No ventures claimed.</p>
            <p className="text-xs mt-1">Click 'Claim' on a venture card.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ClaimedVenturesSidebar;