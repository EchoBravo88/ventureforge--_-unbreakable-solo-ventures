
import React, { useState } from 'react';
import { Venture, OpsToolkit } from '../types';
import Accordion from './Accordion';

interface AssetViewerProps {
  venture: Venture;
  reports: { [key: string]: { data: any } }; // Assuming reports are pre-loaded for a Crucible venture
}

type ActiveTab = 'mvp' | 'toolkit' | 'simulation';

const AssetViewer: React.FC<AssetViewerProps> = ({ venture, reports }) => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('mvp');

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    // Add notification logic here if available
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'mvp':
        const mvpData = reports['mvp']?.data;
        return mvpData ? (
          <div>
            <button
              onClick={() => copyToClipboard(mvpData)}
              className="mb-4 text-xs font-semibold py-1 px-3 rounded-md bg-accent text-black hover:bg-accent-hover"
            >
              Copy HTML Code
            </button>
            <iframe srcDoc={mvpData} title="MVP Landing Page" className="w-full h-96 border border-color rounded-md bg-white"/>
          </div>
        ) : <Placeholder text="MVP Landing Page not generated." />;
      case 'toolkit':
        const toolkitData = reports['toolkit']?.data as OpsToolkit;
        return toolkitData ? (
          <div className="space-y-2">
            <Accordion title="Trust & Transparency Page" defaultOpen>
              <pre className="text-sm text-secondary whitespace-pre-wrap bg-background-primary p-3 rounded-md border border-color max-h-48 overflow-y-auto">{toolkitData.trustPageContent}</pre>
            </Accordion>
            <Accordion title="Governance KPIs">
              <ul className="list-disc list-inside text-sm text-secondary space-y-1 p-2">
                {toolkitData.governanceKPIs.map((item, i) => <li key={i}>{item}</li>)}
              </ul>
            </Accordion>
            <Accordion title="Early Warning Signals">
              <ul className="list-disc list-inside text-sm text-secondary space-y-1 p-2">
                {toolkitData.warningSignals.map((item, i) => <li key={i}>{item}</li>)}
              </ul>
            </Accordion>
          </div>
        ) : <Placeholder text="Governance & Ops Toolkit not generated." />;
      case 'simulation':
        const simData = reports['simulation']?.data;
        return simData ? (
            <pre className="text-sm text-secondary whitespace-pre-wrap bg-background-primary p-3 rounded-md border border-color max-h-96 overflow-y-auto">{simData}</pre>
        ) : <Placeholder text="18-Month Survivability Report not generated." />;
      default:
        return null;
    }
  };

  return (
    <div className="card-bg border border-color rounded-lg p-4">
      <div className="flex items-center border-b border-color mb-4">
        <TabButton label="MVP Landing Page" isActive={activeTab === 'mvp'} onClick={() => setActiveTab('mvp')} />
        <TabButton label="Ops Toolkit" isActive={activeTab === 'toolkit'} onClick={() => setActiveTab('toolkit')} />
        <TabButton label="Market Simulation" isActive={activeTab === 'simulation'} onClick={() => setActiveTab('simulation')} />
      </div>
      <div>{renderContent()}</div>
    </div>
  );
};

const TabButton: React.FC<{label: string, isActive: boolean, onClick: () => void}> = ({ label, isActive, onClick}) => (
    <button
        onClick={onClick}
        className={`px-4 py-2 text-sm font-semibold border-b-2 transition-colors ${
            isActive ? 'border-accent text-accent' : 'border-transparent text-secondary hover:text-primary'
        }`}
    >
        {label}
    </button>
);

const Placeholder: React.FC<{text: string}> = ({ text }) => (
    <div className="text-center text-secondary py-16 border-2 border-dashed border-color rounded-lg h-full flex flex-col justify-center items-center">
        <p className="text-sm">{text}</p>
        <p className="text-xs mt-1">Generate it from the Venture Detail modal first.</p>
    </div>
);


export default AssetViewer;