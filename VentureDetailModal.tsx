import React, { useState, ReactNode } from 'react';
import { Venture, OpsToolkit } from './types';
import * as enhancementService from './services/enhancementService';
import { useVenture } from './contexts/VentureContext';
import Modal from './components/Modal';
import Accordion from './components/Accordion';
import Gauge from './components/Gauge';
import Spinner from './components/Spinner';
import { Zap, Code, Bot, Briefcase, DollarSign, Shield, Scale, Users, Gavel, Swords, Drama, Rocket, Target, Lightbulb, TrendingUp, Sparkles, RefreshCw, AlertTriangle, UserCheck } from 'lucide-react';

interface VentureDetailModalProps {
  venture: Venture | null;
  isOpen: boolean;
  onClose: () => void;
  onIterate: (venture: Venture) => void;
}

type ReportType = 'simulation' | 'mandate' | 'mvp' | 'toolkit';

const VentureDetailModal: React.FC<VentureDetailModalProps> = ({ venture, isOpen, onClose, onIterate }) => {
  const [reports, setReports] = useState<{ [key in ReportType]?: { data: any; isLoading: boolean } }>({});
  const { updateVentureActivity, addNotification } = useVenture();

  if (!venture) return null;

  const handleGenerateReport = async (type: ReportType) => {
    setReports(prev => ({ ...prev, [type]: { data: '', isLoading: true } }));
    try {
      let data: string | OpsToolkit = '';
      switch (type) {
        case 'simulation':
          data = await enhancementService.runMarketSimulation(venture);
          break;
        case 'mandate':
          data = await enhancementService.getTodaysMandate(venture, venture.marketTiming);
          break;
        case 'mvp':
          data = await enhancementService.generateMvp(venture);
          break;
        case 'toolkit':
          data = await enhancementService.generateOpsToolkit(venture);
          break;
      }
      setReports(prev => ({ ...prev, [type]: { data, isLoading: false } }));
      
      if (venture.isClaimed) {
        updateVentureActivity(venture.id);
        addNotification(`Activity on "${venture.ventureName}" has been updated.`, 'success');
      }

    } catch (error) {
      console.error(`Failed to generate ${type}`, error);
      const errorMsg = `Error generating report for ${type}.`;
      setReports(prev => ({ ...prev, [type]: { data: errorMsg, isLoading: false } }));
      addNotification(errorMsg, 'error');
    }
  };
  
  const rarityStyles: { [key in Venture['rarity']]: string } = {
    Common: 'text-gray-400',
    Uncommon: 'text-blue-400',
    Rare: 'text-purple-400',
    Epic: 'text-pink-400',
    Legendary: 'text-yellow-400',
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Venture Analysis">
      <div className="space-y-4">
          <div>
              <h3 className="text-2xl font-bold text-primary mb-1">{venture.ventureName}</h3>
              <p className="text-secondary mb-2">{venture.tagline}</p>
              <span className={`text-sm font-bold ${rarityStyles[venture.rarity]}`}>{venture.rarity} Blueprint</span>
          </div>

          {venture.scl_breaches && venture.scl_breaches.length > 0 && (
            <div className="p-4 bg-red-900/50 border border-danger-color text-red-300 rounded-lg my-4">
              <h4 className="font-bold flex items-center gap-2"><AlertTriangle size={18} /> Sovereign Clause Ledger Breaches</h4>
              <ul className="list-disc list-inside text-sm mt-2">
                {venture.scl_breaches.map((breach, i) => <li key={i}>{breach}</li>)}
              </ul>
              <p className="text-xs mt-2">This venture does not fully adhere to the founder's core constraints and may require modification or rejection.</p>
            </div>
          )}
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Gauge value={venture.chaosAnalysis.compositeAntifragilityScore} label="Resilience Score" />
                <Gauge value={venture.marketTiming.marketTimingScore} label="Market Timing Score" />
                <Gauge value={venture.founderVetting.founderFitScoreFFS} label="Founder Fit Score" />
          </div>
          
          {(venture.rarity === 'Epic' || venture.rarity === 'Legendary') && venture.xFactor && (
                <Accordion title="Rarity Analysis" headerContent={<><Sparkles size={16}/> Rarity Analysis</>} defaultOpen>
                  <div className="space-y-2 text-sm text-secondary">
                    <h4 className="font-semibold text-primary">Justification for {venture.rarity} Rarity:</h4>
                    <p>This venture achieved a high rarity classification due to a synergistic alignment of strong core metrics and the identification of a unique, time-sensitive market opportunity.</p>
                    <div className="p-3 bg-background-primary rounded-md border border-color mt-2">
                      <strong className="text-accent">X-Factor Signal:</strong>
                      <p>{venture.xFactor}</p>
                    </div>
                  </div>
              </Accordion>
          )}

          <Accordion title="Venture Overview" headerContent={<><Briefcase size={16}/> Venture Overview</>} defaultOpen>
              <div className="space-y-4 text-sm text-secondary">
                <p className="whitespace-pre-line">{venture.ventureDescription}</p>
                  <p className="text-xs pt-2 border-t border-color"><strong>Concept Origin:</strong> {venture.geneticLineage}</p>
              </div>
          </Accordion>

          <Accordion title="Founder Alignment" headerContent={<><UserCheck size={16}/> Founder Alignment</>}>
             <div className="space-y-4">
                <div className="flex items-center justify-around text-center">
                    <InfoItem label="Commitment Score" value={`${venture.founderVetting.commitmentScore || 'N/A'}/100`} />
                </div>
                {venture.founderVetting.epistemicDissonance && (
                    <div className="p-3 bg-yellow-900/30 border border-yellow-400/50 rounded-md text-sm">
                        <strong className="text-yellow-300">Epistemic Dissonance Detected:</strong>
                        <p className="text-yellow-200/80">{venture.founderVetting.epistemicDissonance}</p>
                    </div>
                )}
                 {!venture.founderVetting.epistemicDissonance && (
                     <p className="text-sm text-center text-accent-secondary">Founder commitment and venture viability are well-aligned.</p>
                 )}
             </div>
          </Accordion>
          
          <Accordion title="Launch Plan" headerContent={<><Rocket size={16}/> Launch Plan</>}>
                <div className="space-y-4 text-sm text-secondary">
                <p><strong>90-Day Launch Plan:</strong> The initial launch focuses on achieving the following milestones: {venture.tacticalExecution.mvlChecklist.join(', ')}.</p>
                <p><strong>Primary Risk:</strong> The most likely initial point of failure is '{venture.tacticalExecution.firstFailurePrediction}'.</p>
                <p><strong>Contingency Plan:</strong> In that event, the pre-planned pivot is to: {venture.tacticalExecution.pivotStrategy}.</p>
              </div>
          </Accordion>
          
          <Accordion title="Growth Levers" headerContent={<><TrendingUp size={16}/> Growth Levers</>}>
                <div className="space-y-4 text-sm text-secondary">
                <p><strong>User Engagement Hook:</strong> {venture.psychologicalLeverage.behavioralHook}</p>
                <p><strong>Key Success Driver:</strong> The single most critical area for the founder to focus their energy and resources on is {venture.psychologicalLeverage.optimalInvestmentFocus}.</p>
                <p><strong>Pricing Strategy:</strong> {venture.psychologicalLeverage.monetizationPattern}</p>
              </div>
          </Accordion>

          <Accordion title="Financial Projections" headerContent={<><DollarSign size={16}/> Financial Projections</>}>
              <InfoGrid>
                  <InfoItem label="Y1 Revenue Potential" value={`$${venture.financialProjection.targetAnnualRevenue.toLocaleString()} ARR`} />
                  <InfoItem label="Founder Y1 Income" value={`$${venture.financialProjection.targetFounderIncomeY1.toLocaleString()}`} />
                  <InfoItem label="Monthly Burn Rate" value={`$${venture.financialProjection.monthlyBurn.toLocaleString()}`} />
                  <InfoItem label="Automation Level" value={`${venture.automationPlan.automationPercent}%`} />
                  <InfoItem label="Daily Founder Work" value={`${venture.automationPlan.humanLaborHoursPerDay} hours`} />
                  <InfoItem label="Unit Price" value={`$${venture.financialProjection.x3PricingPower.toLocaleString()} / ${venture.financialProjection.unitDescription}`} />
              </InfoGrid>
                <p className="text-xs text-secondary mt-4">These projections are based on replacing a human role costing ${venture.financialProjection.humanLaborCostPerHr}/hr and achieving a target of {venture.financialProjection.targetMonthlyUnits} units sold per month.</p>
                <p className="text-xs text-secondary/70 mt-2">A **Metabolic Tax** of **${(venture.financialProjection.metabolicTax || 0).toLocaleString()}** is allocated from revenue for systemic maintenance and governance.</p>
          </Accordion>

          <div id="tutorial-target-governance-ethics">
              <h4 className="text-lg font-semibold text-primary my-4">Governance & Ethics by Design</h4>
                <Accordion title="Regulatory & Compliance" headerContent={<><Gavel size={16}/> Regulatory & Compliance</>}>
                  <ul className="space-y-3">
                      {venture.regulatoryCompliance.relevantRegulations.map((reg, i) => (
                          <li key={i}>
                              <strong className="text-primary">{reg.name}:</strong>
                              <p className="text-sm text-secondary">{reg.summary}</p>
                          </li>
                      ))}
                  </ul>
                  <h5 className="font-semibold mt-4 mb-2 text-primary">Initial Checklist:</h5>
                  <ul className="list-disc list-inside text-sm text-secondary space-y-1">
                      {venture.regulatoryCompliance.complianceChecklist.map((item, i) => <li key={i}>{item}</li>)}
                  </ul>
              </Accordion>
              <Accordion title="Adversarial Resilience" headerContent={<><Swords size={16}/> Adversarial Resilience</>}>
                  <ul className="space-y-3">
                      {venture.adversarialResilience.keyThreats.map((threat, i) => (
                            <li key={i}>
                              <strong className="text-primary">{threat.name}:</strong>
                              <p className="text-sm text-secondary">{threat.mitigation}</p>
                          </li>
                      ))}
                  </ul>
                    <h5 className="font-semibold mt-4 mb-2 text-primary">Resilience Summary:</h5>
                  <p className="text-sm text-secondary">{venture.adversarialResilience.resilienceSummary}</p>
              </Accordion>
              <Accordion title="Stakeholder Impact" headerContent={<><Users size={16}/> Stakeholder Impact</>}>
                  <ul className="space-y-3">
                      {venture.stakeholderImpact.stakeholders.map((sh, i) => (
                          <li key={i}>
                              <strong className="text-primary">{sh.name}:</strong>
                              <p className="text-sm text-secondary">{sh.impactAnalysis}</p>
                          </li>
                      ))}
                  </ul>
                  <h5 className="font-semibold mt-4 mb-2 text-primary">Core Ethical Consideration:</h5>
                  <p className="text-sm text-secondary">{venture.stakeholderImpact.ethicalConsiderations}</p>
              </Accordion>
          </div>
          
          <div>
              <h4 className="text-lg font-semibold text-primary my-4">AI Reports</h4>
              <div className="space-y-3">
                  <ReportGenerator title="18-Month Market Simulation" type="simulation" onGenerate={handleGenerateReport} report={reports.simulation} />
                  <ReportGenerator title="Today's Top Priority" type="mandate" onGenerate={handleGenerateReport} report={reports.mandate} />
                  <ReportGenerator title="Generate MVP Landing Page" type="mvp" onGenerate={handleGenerateReport} report={reports.mvp} />
                  <ReportGenerator title="Generate Governance & Ops Toolkit" type="toolkit" onGenerate={handleGenerateReport} report={reports.toolkit} />
              </div>
          </div>
      </div>
      <div className="mt-6 pt-4 border-t border-color flex justify-end items-center gap-3">
        <button onClick={onClose} className="py-2 px-4 text-sm font-semibold rounded-md bg-background-tertiary border border-color hover:bg-white/5">
            Close
        </button>
        <button 
            onClick={() => onIterate(venture)}
            className="flex items-center justify-center gap-2 py-2 px-4 text-sm font-semibold rounded-md transition-colors bg-accent text-black hover:bg-accent-hover">
            <RefreshCw size={16} />
            Iterate Venture
        </button>
      </div>
    </Modal>
  );
};

const InfoGrid: React.FC<{children: ReactNode}> = ({children}) => <div className="grid grid-cols-2 md:grid-cols-3 gap-4">{children}</div>;
const InfoItem: React.FC<{label: string, value: string | number}> = ({label, value}) => (
    <div>
        <p className="text-xs text-secondary font-semibold uppercase tracking-wider">{label}</p>
        <p className="text-primary font-medium">{value}</p>
    </div>
);

interface ReportGeneratorProps {
    title: string;
    type: ReportType;
    onGenerate: (type: ReportType) => void;
    report?: { data: any; isLoading: boolean };
}
const ReportGenerator: React.FC<ReportGeneratorProps> = ({title, type, onGenerate, report}) => (
    <div className="card-bg border border-color rounded-lg p-4">
        <div className="flex justify-between items-center">
            <p className="font-semibold text-sm">{title}</p>
            {!report?.data && (
                 <button onClick={() => onGenerate(type)} disabled={report?.isLoading} className="bg-accent text-black text-xs font-bold py-1 px-3 rounded-md hover:bg-accent-hover disabled:opacity-50">
                    {report?.isLoading ? 'Generating...' : 'Generate'}
                </button>
            )}
        </div>
        {report?.isLoading && <div className="flex justify-center p-4"><Spinner/></div>}
        {report?.data && (
            <div className="mt-3">
                {type === 'mvp' && typeof report.data === 'string' && (
                     /* SECURITY NOTE: Rendering raw HTML from an AI is risky. 
                        In a production app, this content should be sanitized using a library like DOMPurify 
                        before being set in srcDoc to prevent potential XSS attacks.
                        Example: iframe.srcdoc = DOMPurify.sanitize(report.data); */
                     <iframe srcDoc={report.data} title="MVP Landing Page" className="w-full h-96 border border-color rounded-md"/>
                )}
                {type === 'toolkit' && typeof report.data === 'object' && (
                    <div className="space-y-4">
                        <Accordion title="Trust & Transparency Page" headerContent={<>Trust & Transparency Page</>}>
                           <pre className="text-sm text-secondary whitespace-pre-wrap bg-background-primary p-3 rounded-md border border-color max-h-48 overflow-y-auto">{report.data.trustPageContent}</pre>
                        </Accordion>
                        <Accordion title="Governance KPIs" headerContent={<>Governance KPIs</>}>
                            <ul className="list-disc list-inside text-sm text-secondary space-y-1">
                               {report.data.governanceKPIs.map((item: string, i: number) => <li key={i}>{item}</li>)}
                           </ul>
                        </Accordion>
                         <Accordion title="Early Warning Signals" headerContent={<>Early Warning Signals</>}>
                            <ul className="list-disc list-inside text-sm text-secondary space-y-1">
                               {report.data.warningSignals.map((item: string, i: number) => <li key={i}>{item}</li>)}
                           </ul>
                        </Accordion>
                    </div>
                )}
                {typeof report.data === 'string' && type !== 'mvp' &&(
                    <pre className="text-sm text-secondary whitespace-pre-wrap bg-background-primary p-3 rounded-md border border-color max-h-48 overflow-y-auto">{report.data}</pre>
                )}
            </div>
        )}
    </div>
);


export default VentureDetailModal;