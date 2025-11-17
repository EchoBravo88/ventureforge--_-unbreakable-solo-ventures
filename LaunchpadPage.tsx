import React from 'react';
import { useVenture } from './contexts/VentureContext';
import { Venture, Page } from './types';
import { ArrowLeft, Rocket } from 'lucide-react';
import InteractiveChecklist from './components/InteractiveChecklist';
import AssetViewer from './components/AssetViewer';
import Gauge from './components/Gauge';

interface LaunchpadPageProps {
  onNavigate: (page: Page) => void;
}

const LaunchpadPage: React.FC<LaunchpadPageProps> = ({ onNavigate }) => {
  const { crucibleVenture, setCrucibleVenture } = useVenture();

  if (!crucibleVenture) {
    return (
      <main className="p-8 flex items-center justify-center h-full">
        <div className="text-center text-secondary py-24 border-2 border-dashed border-color rounded-lg max-w-lg mx-auto">
          <Rocket strokeWidth={1.5} size={40} className="mx-auto mb-4 text-secondary/50" />
          <h2 className="text-xl font-heading text-primary">The Launchpad is empty.</h2>
          <p className="text-sm mt-2 mb-4">Move a venture from your Claimed Ventures to begin focused work.</p>
          <button 
            onClick={() => onNavigate('claimed_ventures')}
            className="btn bg-accent text-black font-bold py-2 px-6 rounded-md"
          >
            Go to Claimed Ventures
          </button>
        </div>
      </main>
    );
  }

  const mockReports = {
    mvp: { data: crucibleVenture.opsToolkit?.trustPageContent },
    toolkit: { data: crucibleVenture.opsToolkit },
    simulation: { data: 'Simulation report not generated for this view.'}
  };

  return (
    <main className="p-8">
        <div className="flex justify-between items-start mb-8">
            <div>
                <button onClick={() => onNavigate('claimed_ventures')} className="flex items-center gap-2 text-sm text-secondary hover:text-primary mb-2 transition-colors duration-short">
                    <ArrowLeft strokeWidth={1.5} size={16} /> Back to Claimed Ventures
                </button>
                <h1 className="text-3xl font-heading text-primary mb-1 flex items-center gap-3">
                    <Rocket strokeWidth={1.5} size={30} className="text-accent"/>
                    Launchpad: {crucibleVenture.ventureName}
                </h1>
                <p className="text-secondary">{crucibleVenture.tagline}</p>
            </div>
            <button onClick={() => setCrucibleVenture(null)} className="btn text-xs font-semibold py-1 px-3 rounded-md bg-background-tertiary border border-color hover:bg-white/5">
                Remove from Launchpad
            </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-2 space-y-8">
                <div>
                    <h2 className="text-xl font-heading text-primary mb-4">Generated Assets</h2>
                    <AssetViewer venture={crucibleVenture} reports={mockReports} />
                </div>
                 <div>
                    <h2 className="text-xl font-heading text-primary mb-4">Venture Status</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Gauge value={crucibleVenture.chaosAnalysis.compositeAntifragilityScore} label="Resilience Score" />
                        <Gauge value={crucibleVenture.marketTiming.marketTimingScore} label="Market Timing Score" />
                        <Gauge value={crucibleVenture.founderVetting.founderFitScoreFFS} label="Founder Fit Score" />
                    </div>
                 </div>
            </div>
            <div className="lg:col-span-1">
                <h2 className="text-xl font-heading text-primary mb-4">Launch Plan Progress</h2>
                <InteractiveChecklist
                    items={crucibleVenture.tacticalExecution.mvlChecklist}
                    ventureId={crucibleVenture.id}
                />
            </div>
        </div>
    </main>
  );
};

export default LaunchpadPage;