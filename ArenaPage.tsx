
import React, { useState, useEffect } from 'react';
import { useVenture } from './contexts/VentureContext';
import { Venture } from './types';
import VentureSelector from './components/VentureSelector';
import VentureRadarChart from './components/VentureRadarChart';
import ComparisonTable from './components/ComparisonTable';
import { compareVentures } from './services/geminiService';
import Spinner from './components/Spinner';
import { Swords, BrainCircuit } from 'lucide-react';

const ArenaPage: React.FC = () => {
  const { claimedVentures, updateVentureActivity } = useVenture();
  const [selectedVentures, setSelectedVentures] = useState<Venture[]>([]);
  const [synthesis, setSynthesis] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSelectionChange = (venture: Venture) => {
    setSelectedVentures(prev => {
      if (prev.some(v => v.id === venture.id)) {
        return prev.filter(v => v.id !== venture.id);
      }
      if (prev.length < 3) {
        return [...prev, venture];
      }
      return prev;
    });
  };

  useEffect(() => {
    // Auto-select first 2 ventures on load if available
    if (claimedVentures.length >= 2) {
        setSelectedVentures(claimedVentures.slice(0, 2));
    }
  }, [claimedVentures]);

  const handleGenerateSynthesis = async () => {
    if (selectedVentures.length < 2) return;
    setIsLoading(true);
    setSynthesis('');
    try {
        const result = await compareVentures(selectedVentures);
        setSynthesis(result);
        // Using the Arena is an activity, so update the timers for selected ventures
        selectedVentures.forEach(v => updateVentureActivity(v.id));
    } catch (error) {
        setSynthesis("Failed to generate comparison synthesis. The AI may be overloaded.");
    } finally {
        setIsLoading(false);
    }
  }

  return (
    <main className="p-4 sm:p-6 lg:p-8 fade-in">
        <h1 className="text-3xl font-bold text-primary mb-2 flex items-center gap-3">
            <Swords size={30} className="text-accent"/>
            The Arena
        </h1>
        <p className="text-secondary mb-8">Compare your claimed ventures side-by-side to make better strategic decisions.</p>
        
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            <div className="lg:col-span-1">
                <VentureSelector 
                    ventures={claimedVentures}
                    selectedVentures={selectedVentures}
                    onSelectionChange={handleSelectionChange}
                />
            </div>

            <div className="lg:col-span-3">
                {selectedVentures.length > 0 ? (
                    <div className="space-y-6">
                        <div>
                            <h2 className="text-xl font-bold text-primary mb-4">Venture Fingerprints</h2>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {selectedVentures.map(v => (
                                    <div key={v.id} className="card-bg border border-color rounded-lg p-2 text-center">
                                        <h3 className="font-bold text-sm text-primary truncate">{v.ventureName}</h3>
                                        <div className="h-40">
                                           <VentureRadarChart data={{
                                                labels: ['Fit', 'Resilience', 'Timing', 'Profit', 'Auto'],
                                                datasets: [{
                                                    label: v.ventureName,
                                                    data: [
                                                        v.founderVetting.founderFitScoreFFS,
                                                        v.chaosAnalysis.compositeAntifragilityScore,
                                                        v.marketTiming.marketTimingScore,
                                                        Math.min(100, (v.financialProjection.targetFounderIncomeY1 / 150000) * 100),
                                                        v.automationPlan.automationPercent,
                                                    ],
                                                }],
                                            }} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div>
                            <h2 className="text-xl font-bold text-primary mb-4">Quantitative Comparison</h2>
                            <ComparisonTable ventures={selectedVentures} />
                        </div>
                        
                        <div>
                            <h2 className="text-xl font-bold text-primary mb-4">AI Strategic Synthesis</h2>
                            <div className="card-bg border border-color rounded-lg p-4">
                                <button 
                                    onClick={handleGenerateSynthesis}
                                    disabled={isLoading || selectedVentures.length < 2}
                                    className="w-full bg-accent-secondary text-black font-bold py-2 px-4 rounded-md transition-colors hover:scale-105 disabled:bg-gray-600 disabled:cursor-not-allowed mb-4 flex items-center justify-center gap-2">
                                    <BrainCircuit size={18}/>
                                    {isLoading ? 'Synthesizing...' : 'Generate Strategic Recommendation'}
                                </button>
                                {isLoading && <div className="flex justify-center p-4"><Spinner /></div>}
                                {synthesis && (
                                    <div className="p-3 bg-background-primary rounded-md border border-color">
                                        <p className="text-sm text-secondary whitespace-pre-wrap">{synthesis}</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="text-center text-secondary py-24 border-2 border-dashed border-color rounded-lg h-full flex flex-col justify-center items-center">
                        <p className="text-sm">Select 2 to 3 ventures from the list to begin comparison.</p>
                        <p className="text-xs mt-1">You need to claim ventures from the Generator page first.</p>
                    </div>
                )}
            </div>
        </div>
    </main>
  );
};

export default ArenaPage;