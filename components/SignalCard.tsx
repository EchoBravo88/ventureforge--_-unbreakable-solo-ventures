import React, { useState } from 'react';
import { useVenture } from '../contexts/VentureContext';
import { analyzeSignalImplication } from '../services/oracleService';
import Spinner from './Spinner';
import { TrendingUp, FileText, Landmark, FlaskConical } from 'lucide-react';

interface Signal {
    title: string;
    summary: string;
    type: string;
    sourceName: string;
}

interface SignalCardProps {
    signal: Signal;
}

const SignalCard: React.FC<SignalCardProps> = ({ signal }) => {
  const [implication, setImplication] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { founderProfile, claimedVentures } = useVenture();

  const handleAnalyze = async () => {
    setIsLoading(true);
    setImplication('');
    try {
      const result = await analyzeSignalImplication(signal, founderProfile, claimedVentures);
      setImplication(result);
    } catch (error) {
      setImplication('Failed to analyze implication. The AI may be overloaded.');
    } finally {
      setIsLoading(false);
    }
  };

  const getIcon = (type: string) => {
    switch (type.toLowerCase()) {
        case 'funding': return <TrendingUp size={20} className="text-accent-secondary"/>;
        case 'regulatory': return <Landmark size={20} className="text-yellow-400"/>;
        case 'tech breakthrough': return <FlaskConical size={20} className="text-blue-400"/>;
        default: return <FileText size={20} className="text-secondary"/>;
    }
  }

  return (
    <div className="card-bg border border-color rounded-lg p-4 flex flex-col">
      <div className="flex items-start gap-3 mb-3">
        <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-md bg-background-tertiary">
            {getIcon(signal.type)}
        </div>
        <div>
            <h4 className="font-bold text-primary">{signal.title}</h4>
            <span className="text-xs font-semibold bg-gray-700 text-gray-300 px-2 py-0.5 rounded-full">{signal.type} via {signal.sourceName}</span>
        </div>
      </div>
      <p className="text-sm text-secondary flex-grow">{signal.summary}</p>
      
      {implication && (
        <div className="mt-4 p-3 bg-background-primary border border-color rounded-md">
            <h5 className="font-semibold text-accent text-sm mb-1">Implication Analysis:</h5>
            <p className="text-xs text-secondary whitespace-pre-wrap">{implication}</p>
        </div>
      )}

      <div className="mt-4 pt-4 border-t border-color">
        <button 
            onClick={handleAnalyze} 
            disabled={isLoading}
            className="w-full text-sm font-semibold py-2 px-3 rounded-md bg-accent text-black hover:bg-accent-hover disabled:bg-gray-600 flex items-center justify-center gap-2">
            {isLoading ? <Spinner /> : null}
            {isLoading ? 'Analyzing...' : 'Analyze Implication For Me'}
        </button>
      </div>
    </div>
  );
};

export default SignalCard;
