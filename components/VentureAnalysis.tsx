
import React, { useState } from 'react';
import BarChart from './BarChart';
import { TrendingUp, Shield, DollarSign } from 'lucide-react';

const VentureAnalysis: React.FC = () => {
    const [activeTab, setActiveTab] = useState('market');

    const marketData = [
        { label: 'TAM', value: 1200000000, color: 'bg-blue-500' },
        { label: 'SAM', value: 300000000, color: 'bg-cyan-500' },
        { label: 'SOM', value: 15000000, color: 'bg-teal-500' },
    ];
    const financialData = [
        { label: 'Y1 Revenue', value: 820000, color: 'bg-green-500' },
        { label: 'Y1 Profit', value: 450000, color: 'bg-emerald-500' },
        { label: 'CAC', value: 120, color: 'bg-amber-500' },
    ];


  return (
    <div className="card-bg border border-color rounded-lg p-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-bold">Venture Insight & Analysis</h3>
        <div className="flex items-center border border-color rounded-md p-1 text-xs">
            <TabButton label="Market Potential" isActive={activeTab === 'market'} onClick={() => setActiveTab('market')} />
            <TabButton label="Team Viability" isActive={activeTab === 'team'} onClick={() => setActiveTab('team')} />
            <TabButton label="Financial Model" isActive={activeTab === 'financial'} onClick={() => setActiveTab('financial')} />
        </div>
      </div>

      <div>
        {activeTab === 'market' && (
            <div className="space-y-4" id="tutorial-target-tam-explainer">
                <BarChart data={marketData} />
                <p className="text-xs text-secondary px-4">Key Risk: Regulatory Hurdles</p>
            </div>
        )}
         {activeTab === 'team' && (
            <div className="p-8 text-center text-secondary">
                <p>Team Viability analysis not available in this view.</p>
            </div>
        )}
        {activeTab === 'financial' && (
             <div className="space-y-4">
                <BarChart data={financialData} />
                <p className="text-xs text-secondary px-4">Core Thesis: High gross margin, scalable with low capex.</p>
            </div>
        )}
      </div>
    </div>
  );
};

const TabButton: React.FC<{label: string, isActive: boolean, onClick: () => void}> = ({ label, isActive, onClick}) => (
    <button 
        onClick={onClick}
        aria-label={label}
        className={`px-3 py-1 rounded ${isActive ? 'bg-background-tertiary' : 'text-secondary hover:bg-white/5'}`}
    >
        {label}
    </button>
)

export default VentureAnalysis;