import React, { useState, useEffect, useCallback } from 'react';
import { useVenture } from './contexts/VentureContext';
import { getMarketSignals } from './services/oracleService';
import SignalCard from './components/SignalCard';
import Spinner from './components/Spinner';
import { Webhook, RefreshCw } from 'lucide-react';

const MarketSignalsPage: React.FC = () => {
  const { founderProfile } = useVenture();
  const [signals, setSignals] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSignals = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await getMarketSignals(founderProfile.focusAreas);
      setSignals(JSON.parse(result));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [founderProfile.focusAreas]);

  useEffect(() => {
    fetchSignals();
  }, [fetchSignals]);

  return (
    <main className="p-4 sm:p-6 lg:p-8 fade-in">
        <div className="flex justify-between items-start mb-2">
            <div>
                <h1 className="text-3xl font-bold text-primary mb-1 flex items-center gap-3">
                    <Webhook size={30} className="text-accent"/>
                    Market Signals
                </h1>
                <p className="text-secondary">Real-time market intelligence feed tailored to your focus areas.</p>
            </div>
            <button 
                onClick={fetchSignals}
                disabled={isLoading}
                className="flex items-center gap-2 bg-background-tertiary border border-color text-sm font-semibold py-2 px-4 rounded-md transition-colors hover:bg-white/5 disabled:opacity-50">
                <RefreshCw size={16} className={isLoading ? 'animate-spin' : ''}/>
                Refresh Signals
            </button>
        </div>
        <p className="text-xs text-secondary mb-8">
            Focusing on: {founderProfile.focusAreas.join(', ')}
        </p>

        {isLoading && (
            <div className="flex flex-col items-center justify-center h-96">
                <Spinner />
                <p className="mt-4 text-secondary">Scanning for market signals...</p>
            </div>
        )}

        {error && (
            <div className="bg-red-900/50 border border-danger-color text-red-300 p-4 rounded-lg" role="alert">
                <p className="font-bold">Error Fetching Signals</p>
                <p className="text-sm mt-1">{error}</p>
            </div>
        )}

        {!isLoading && !error && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {signals.map((signal, index) => (
                    <SignalCard key={index} signal={signal} />
                ))}
            </div>
        )}
    </main>
  );
};

export default MarketSignalsPage;