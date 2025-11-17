import React, { useState, useEffect } from 'react';
import { Venture, Page } from './types';
import { synthesizePortfolio } from './services/enhancementService';
import { useVenture } from './contexts/VentureContext';
import { BarChart3, BrainCircuit, Flame, Swords, Trash2, CheckCircle } from 'lucide-react';

interface ClaimedVenturesPageProps {
    onNavigate: (page: Page) => void;
}

const ClaimedVenturesPage: React.FC<ClaimedVenturesPageProps> = ({ onNavigate }) => {
  const { claimedVentures, setClaimedVentures, crucibleVenture, setCrucibleVenture, addNotification, appMode } = useVenture();
  const [thesis, setThesis] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (claimedVentures.length > 1 && appMode === 'expert') {
      setIsLoading(true);
      synthesizePortfolio(claimedVentures)
        .then(setThesis)
        .catch(err => {
            setThesis("Failed to generate portfolio synthesis. The AI may be overloaded.");
            console.error("Failed to synthesize portfolio", err);
        })
        .finally(() => setIsLoading(false));
    } else {
      setThesis('');
    }
  }, [claimedVentures, appMode]);

  const handlePromoteToLaunchpad = (venture: Venture) => {
    setCrucibleVenture(venture);
    addNotification(`"${venture.ventureName}" has been moved to the Launchpad!`, 'success');
    onNavigate('launchpad');
  };

  const handleDelete = (ventureId: string, ventureName: string) => {
    if(window.confirm(`Are you sure you want to permanently delete "${ventureName}"? This action cannot be undone.`)) {
        const updated = claimedVentures.filter(v => v.id !== ventureId);
        setClaimedVentures(updated);
        localStorage.setItem('claimedVentures', JSON.stringify(updated));
        addNotification(`"${ventureName}" has been deleted.`, 'info');
        if(crucibleVenture?.id === ventureId) {
            setCrucibleVenture(null);
        }
    }
  };

  const getDaysRemaining = (lastActive?: number): number => {
    if (!lastActive) return 14;
    const now = Date.now();
    const elapsedMs = now - lastActive;
    const remainingMs = (14 * 24 * 60 * 60 * 1000) - elapsedMs;
    return Math.max(0, Math.ceil(remainingMs / (24 * 60 * 60 * 1000)));
  };

  return (
    <main className="flex-grow p-4 sm:p-6 lg:p-8 fade-in">
      <div className="flex justify-between items-start mb-2">
          <div>
            <h1 className="text-3xl font-bold text-primary flex items-center">
              <BarChart3 size={32} className="mr-3 text-accent" />
              Claimed Ventures
            </h1>
            <p className="text-secondary mt-1">Manage, analyze, and compare your claimed venture blueprints.</p>
          </div>
          { appMode === 'expert' && 
            <button 
              onClick={() => onNavigate('arena')}
              disabled={claimedVentures.length < 2}
              className="flex items-center gap-2 bg-accent text-black font-bold py-2 px-4 rounded-md transition-colors hover:bg-accent-hover disabled:bg-gray-600 disabled:cursor-not-allowed">
              <Swords size={18}/>
              Compare Ventures
            </button>
          }
      </div>
      { appMode === 'expert' && <p className="text-xs text-secondary mb-8">You must claim at least two ventures to use the comparison Arena.</p> }
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        { appMode === 'expert' && 
          <div className="lg:col-span-2">
            <h2 className="text-xl font-bold text-primary mb-4">Portfolio Synthesis</h2>
            {claimedVentures.length > 1 ? (
              <div className="card-bg border border-color rounded-lg p-6 min-h-[20rem]">
                {isLoading ? (
                  <div className="flex items-center justify-center h-full">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent"></div>
                    <p className="ml-4 text-secondary">Synthesizing meta-venture...</p>
                  </div>
                ) : (
                  <div>
                    <h3 className="text-lg font-semibold text-accent mb-2 flex items-center">
                       <BrainCircuit size={20} className="mr-2" />
                       Portfolio Thesis / Meta-Venture
                    </h3>
                    <p className="text-secondary whitespace-pre-wrap">{thesis}</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center text-secondary py-16 border-2 border-dashed border-color rounded-lg h-full flex flex-col justify-center items-center">
                  <p className="text-sm">Claim at least two ventures to generate a portfolio thesis.</p>
              </div>
            )}
          </div>
        }
        
        <div className={appMode === 'expert' ? 'lg:col-span-1' : 'lg:col-span-3'}>
          <h2 className="text-xl font-bold text-primary mb-4">Claimed Blueprints ({claimedVentures.length})</h2>
          <div className={`space-y-3 max-h-[60vh] overflow-y-auto pr-2 ${appMode === 'guided' ? 'grid grid-cols-1 md:grid-cols-2 gap-4' : ''}`}>
            {claimedVentures.map(venture => {
              const daysRemaining = getDaysRemaining(venture.lastActive);
              const isExpiringSoon = daysRemaining <= 3 && daysRemaining > 0;
              return (
                <div key={venture.id} className="p-4 rounded-lg bg-background-tertiary border border-color">
                  <div className="flex justify-between items-start">
                      <div>
                          <p className="font-semibold text-primary">{venture.ventureName}</p>
                          <p className="text-xs text-secondary">{venture.categories.join(', ')}</p>
                      </div>
                       {crucibleVenture?.id === venture.id && (
                          <div className="flex items-center gap-1 text-xs font-semibold text-accent-secondary bg-accent-secondary/10 px-2 py-1 rounded-full">
                             <CheckCircle size={14} /> Active
                          </div>
                       )}
                  </div>
                  <div className="mt-3 text-xs text-secondary">
                      {isExpiringSoon && <span className="font-bold text-yellow-400">Expiring Soon! </span>}
                      Expires in {daysRemaining} days due to inactivity.
                  </div>
                  <div className="flex items-center gap-2 mt-3 pt-3 border-t border-color">
                      <button 
                          onClick={() => handlePromoteToLaunchpad(venture)}
                          disabled={crucibleVenture?.id === venture.id}
                          className="flex-1 text-xs flex items-center justify-center gap-1.5 py-1.5 px-2 font-semibold rounded-md bg-background-primary border border-color hover:bg-white/5 disabled:opacity-50 disabled:cursor-not-allowed">
                         <Flame size={14}/> Move to Launchpad
                      </button>
                      <button
                          onClick={() => handleDelete(venture.id, venture.ventureName)} 
                          className="p-2 text-secondary hover:text-danger-color rounded-md bg-background-primary border border-color hover:bg-red-500/10">
                          <Trash2 size={14} />
                      </button>
                  </div>
                </div>
              )
            })}
             {claimedVentures.length === 0 && (
                 <div className="text-center text-secondary py-24 border-2 border-dashed border-color rounded-lg col-span-full">
                    <p className="text-sm">No ventures claimed.</p>
                    <p className="text-xs mt-1">Return to the Generator to get started.</p>
                 </div>
             )}
          </div>
        </div>
      </div>
    </main>
  );
};

export default ClaimedVenturesPage;
