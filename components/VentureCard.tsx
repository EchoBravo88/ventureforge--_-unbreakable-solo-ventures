
import React from 'react';
import { Venture, VentureRarity } from '../types';
import { useVenture } from '../contexts/VentureContext';
import { Flag, BarChartHorizontal, DollarSign, Clock, Flame, Lightbulb, Target, AlertTriangle } from 'lucide-react';
import Spinner from './Spinner';
import Accordion from './Accordion';
import VentureRadarChart from './VentureRadarChart';
import Gauge from './Gauge';

interface VentureCardProps {
  venture: Venture;
  onClaim: () => void;
  onSelect: () => void;
  isIterating: boolean;
  isRevealing?: boolean;
}

const RARITY_LEVELS: VentureRarity[] = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'];

const RarityScale: React.FC<{ currentRarity: VentureRarity }> = ({ currentRarity }) => {
    const currentIndex = RARITY_LEVELS.indexOf(currentRarity);
    const rarityStyles: { [key in VentureRarity]: { bg: string; text: string; } } = {
        Common: { bg: 'bg-gray-500', text: 'text-gray-300' },
        Uncommon: { bg: 'bg-blue-500', text: 'text-blue-300' },
        Rare: { bg: 'bg-purple-500', text: 'text-purple-300' },
        Epic: { bg: 'bg-pink-500', text: 'text-pink-300' },
        Legendary: { bg: 'bg-yellow-400', text: 'text-yellow-200' },
    };

    return (
        <div className="flex flex-col items-center">
            <div className="flex items-center gap-1.5 mb-1">
                {RARITY_LEVELS.map((level, index) => {
                    const isActive = index <= currentIndex;
                    return (
                        <div
                            key={level}
                            className={`h-1.5 rounded-full transition-all duration-300 ${isActive ? `${rarityStyles[level].bg}` : 'bg-gray-700'} ${isActive && level === 'Legendary' ? 'w-6' : 'w-4'}`}
                        />
                    );
                })}
            </div>
            <span className={`text-xs font-bold ${rarityStyles[currentRarity].text}`}>{currentRarity}</span>
        </div>
    );
};


const VentureCard: React.FC<VentureCardProps> = React.memo(({ venture, onClaim, onSelect, isIterating, isRevealing }) => {
  const { appMode } = useVenture();

  const radarData = {
    labels: ['Founder Fit', 'Resilience', 'Market Timing', 'Profit Potential', 'Automation'],
    datasets: [
      {
        label: venture.ventureName,
        data: [
          venture.founderVetting.founderFitScoreFFS,
          venture.chaosAnalysis.compositeAntifragilityScore,
          venture.marketTiming.marketTimingScore,
          Math.min(100, (venture.financialProjection.targetFounderIncomeY1 / 150000) * 100),
          venture.automationPlan.automationPercent,
        ],
      },
    ],
  };
  
  const rarityStyles: { [key in Venture['rarity']]: { border: string } } = {
    Common: { border: 'border-color' },
    Uncommon: { border: 'border-[var(--rarity-uncommon)]' },
    Rare: { border: 'border-[var(--rarity-rare)]' },
    Epic: { border: 'border-[var(--rarity-epic)]' },
    Legendary: { border: 'border-[var(--rarity-legendary-border)]' },
  };
  const currentRarityStyle = rarityStyles[venture.rarity];
  const isLegendary = venture.rarity === 'Legendary';

  return (
    <div className={`relative border p-5 flex flex-col h-full transition-all duration-300 hover:-translate-y-1 ${isLegendary ? 'legendary-card' : `card-bg ${currentRarityStyle.border} hover:shadow-2xl hover:shadow-accent/10`} rounded-lg ${isRevealing && isLegendary ? 'reveal-card' : ''}`}>
      {isIterating && (
        <div className="absolute inset-0 bg-background-secondary/80 backdrop-blur-sm flex flex-col items-center justify-center rounded-lg z-10 fade-in">
           <Spinner />
           <p className="mt-2 text-sm font-semibold text-primary">Improving...</p>
        </div>
      )}
      <div className="flex justify-between items-start">
        <h3 className={`text-xl font-bold truncate pr-2 ${isLegendary ? 'text-white' : 'text-primary'}`}>{venture.ventureName}</h3>
        {venture.scl_breaches && venture.scl_breaches.length > 0 && (
          <div className="tooltip absolute top-4 right-24">
            <AlertTriangle size={18} className="text-danger-color" />
            <span className="tooltip-text !w-72 !-ml-36 !text-left">
              <strong className="text-white">SCL Breach Detected:</strong>
              <ul className="list-disc list-inside mt-1 text-white/80">
                {venture.scl_breaches.map((breach, i) => <li key={i}>{breach}</li>)}
              </ul>
            </span>
          </div>
        )}
        <RarityScale currentRarity={venture.rarity} />
      </div>
      <p className={`text-sm mb-3 ${isLegendary ? 'text-yellow-200/70' : 'text-secondary'}`}>{venture.tagline}</p>
      
      <div className="flex-grow">
        <p className="text-sm text-secondary mb-4">{venture.ventureDescription}</p>
        
        <Accordion title="Founder's Briefing" headerContent={<><Lightbulb size={16}/> Founder's Briefing</>}>
            <div className="space-y-3 text-sm">
                <div className="flex items-start gap-3">
                    <Target size={24} className="text-red-400 flex-shrink-0 mt-1"/>
                    <div>
                        <h4 className="font-semibold text-primary">Primary Challenge</h4>
                        <p className="text-secondary">{venture.quickStartGuide.keyChallenge}</p>
                    </div>
                </div>
                <div className="flex items-start gap-3">
                    <Lightbulb size={24} className="text-green-400 flex-shrink-0 mt-1"/>
                     <div>
                        <h4 className="font-semibold text-primary">Strategic Advantage</h4>
                        <p className="text-secondary">{venture.quickStartGuide.strategicAdvantage}</p>
                    </div>
                </div>
            </div>
        </Accordion>

        <div className="h-48 my-4 flex items-center justify-center">
            { appMode === 'expert' ? (
                <VentureRadarChart data={radarData} />
            ) : (
                <Gauge value={Math.round((radarData.datasets[0].data[0]*0.4) + (radarData.datasets[0].data[1]*0.3) + (radarData.datasets[0].data[2]*0.3))} label="Viability Score" />
            )}
        </div>

        <div className={`grid grid-cols-3 gap-3 text-center my-4 border-t border-b py-3 ${isLegendary ? 'border-yellow-200/20' : 'border-color'}`}>
            <KPI icon={<DollarSign size={16}/>} label="Founder Income (Y1)" value={`$${Math.round(venture.financialProjection.targetFounderIncomeY1 / 1000)}k`} isLegendary={isLegendary} />
            <KPI icon={<Clock size={16}/>} label="Founder Workload" value={`${venture.automationPlan.humanLaborHoursPerDay}h / day`} isLegendary={isLegendary}/>
            <KPI icon={<Flame size={16}/>} label="Monthly Burn" value={`$${Math.round(venture.financialProjection.monthlyBurn)}`} isLegendary={isLegendary}/>
        </div>
      </div>
      
      <div className="mt-auto grid grid-cols-2 gap-3">
        <button 
          id="tutorial-target-claim-button"
          onClick={onClaim}
          disabled={venture.isClaimed}
          className={`flex items-center justify-center gap-2 py-2 px-3 text-sm font-semibold rounded-md border transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${isLegendary ? 'bg-yellow-900/50 border-yellow-200/30 text-yellow-200 hover:bg-yellow-800/50' : 'bg-background-tertiary border-color hover:bg-white/5 text-primary'}`}>
          <Flag size={16} />
          {venture.isClaimed ? 'Claimed' : 'Claim Venture'}
        </button>
        <button 
          onClick={onSelect}
          className={`flex items-center justify-center gap-2 py-2 px-3 text-sm font-semibold rounded-md transition-colors ${isLegendary ? 'bg-yellow-400 text-black hover:bg-yellow-300' : 'bg-accent text-black hover:bg-accent-hover'}`}>
          <BarChartHorizontal size={16} />
          Deep Dive
        </button>
      </div>
    </div>
  );
});

const KPI: React.FC<{icon: React.ReactNode, label: string, value: string, isLegendary: boolean}> = ({ icon, label, value, isLegendary }) => (
    <div>
        <div className={`flex items-center justify-center gap-1 mb-1 ${isLegendary ? 'text-yellow-200/70' : 'text-secondary'}`}>
            {icon}
            <p className="text-xs font-medium">{label}</p>
        </div>
        <p className={`text-lg font-bold ${isLegendary ? 'text-white' : 'text-primary'}`}>{value}</p>
    </div>
);


export default VentureCard;