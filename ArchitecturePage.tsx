import React, { useState, useEffect, useMemo } from 'react';
import { Heart, Eye, Brain, TrendingUp, Activity, Shield, Database, Server, Code, Bot, Check, GitCommit, Search, TestTube2 } from 'lucide-react';

const NeuralPlexusBackground: React.FC = () => (
    <>
        <div className="absolute inset-0 z-[-1] bg-background-primary overflow-hidden">
            <div className="absolute inset-0 opacity-20" style={{
                backgroundImage: 'radial-gradient(circle at center, var(--border-color) 0.5px, transparent 0.5px)',
                backgroundSize: '20px 20px',
            }}></div>
            <svg width="100%" height="100%" className="absolute inset-0 z-0 opacity-10">
                <defs>
                    <pattern id="plexus" patternUnits="userSpaceOnUse" width="100" height="100">
                        <path d="M50 0 V100 M0 50 H100" stroke="var(--border-color)" strokeWidth="0.5" />
                    </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#plexus)" />
            </svg>
            <div className="absolute inset-0 bg-grid-animation"></div>
        </div>
        <style>{`
            @keyframes pan-grid {
                0% { background-position: 0% 0%; }
                100% { background-position: 100px 100px; }
            }
            .bg-grid-animation {
                background-image: radial-gradient(circle at 25% 25%, var(--accent-primary) -10%, transparent 30%),
                                radial-gradient(circle at 75% 75%, var(--accent-secondary) -10%, transparent 30%);
                background-size: 200% 200%;
                animation: pan-grid 30s linear infinite;
                filter: blur(80px);
            }
        `}</style>
    </>
);

const PhaseCard: React.FC<{ phase: any, idx: number, color: string }> = ({ phase, idx, color }) => {
  const [isOpen, setIsOpen] = useState(false);
  const colorClass = color === 'accent-primary' ? 'border-accent text-accent' : 'border-accent-secondary text-accent-secondary';
  const hoverClass = color === 'accent-primary' ? 'hover:shadow-accent/20' : 'hover:shadow-accent-secondary/20';

  return (
      <div className={`fade-in-up card-glass border rounded-xl transition-all duration-300 group ${isOpen ? `shadow-2xl ${colorClass}` : 'border-color'} ${hoverClass}`} style={{ animationDelay: `${100 * idx}ms` }}>
        <button onClick={() => setIsOpen(!isOpen)} className="w-full text-left p-6">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-secondary">{phase.timeline}</p>
              <h3 className="font-bold text-lg text-primary mt-1">{phase.phase}</h3>
            </div>
            <div className={`w-8 h-8 flex-shrink-0 flex items-center justify-center rounded-full border-2 ${isOpen ? colorClass : 'border-color'} bg-background-tertiary transition-transform duration-300 ${isOpen ? 'transform rotate-180' : ''}`}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6"/></svg>
            </div>
          </div>
        </button>
        <div className="overflow-hidden transition-all duration-500" style={{ maxHeight: isOpen ? '500px' : '0px' }}>
          <div className="px-6 pb-6 pt-2 space-y-3">
              <h4 className="font-semibold text-primary text-sm">Process Flow:</h4>
              <ul className="space-y-2">
                {phase.process.map((step: string, i: number) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-secondary">
                    <Check size={14} className={`flex-shrink-0 ${colorClass}`} />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
          </div>
        </div>
      </div>
  );
};

const TechStackColumn: React.FC<{ title: string, icon: React.ElementType, color: string, data: any[] }> = ({ title, icon: Icon, color, data }) => {
    const colorClass = color === 'accent-primary' ? 'text-accent' : 'text-accent-secondary';
    const borderClass = color === 'accent-primary' ? 'border-accent' : 'border-accent-secondary';
    return (
        <div className="space-y-4 fade-in-up" style={{animationDelay: '100ms'}}>
            <h3 className={`text-xl font-bold text-primary mb-4 flex items-center gap-3 border-b-2 pb-3 ${borderClass}`}>
                <Icon size={24} className={colorClass} /> {title}
            </h3>
            {data.map((item, idx) => (
                <div key={idx} className="card-bg border border-color p-4 rounded-lg fade-in-up" style={{animationDelay: `${(idx + 1) * 150}ms`}}>
                    <h4 className="font-semibold text-primary flex items-center gap-2 mb-2">
                        <item.icon size={16} className="text-secondary" />
                        {item.title}
                    </h4>
                    <ul className="list-disc list-inside text-sm text-secondary pl-2 space-y-1">
                        {item.content.map((line: string, lineIdx: number) => <li key={lineIdx}>{line}</li>)}
                    </ul>
                </div>
            ))}
        </div>
    );
};

const TimelineItem: React.FC<{ index: number; sprint: { sprint: string; tasks: string[], icon: React.ElementType } }> = ({ index, sprint }) => (
    <div className="relative fade-in-up" style={{animationDelay: `${100 * index}ms`}}>
        <div className="absolute left-[-57px] top-0 w-10 h-10 rounded-full bg-background-secondary border-2 border-color flex items-center justify-center">
            <sprint.icon size={20} className="text-accent-secondary" />
        </div>
        <div className="ml-4 mb-10 card-glass border border-color rounded-lg p-6 group hover:border-accent-secondary/50 transition-colors duration-300">
            <h3 className="font-bold text-lg text-primary">{sprint.sprint}</h3>
            <p className="text-xs text-secondary font-semibold uppercase tracking-wider mb-3">Weeks {index*2 + 1}-{index*2 + 2}</p>
            <ul className="mt-2 space-y-2">
                {sprint.tasks.map((task, taskIdx) => (
                    <li key={taskIdx} className="text-sm text-secondary flex items-start gap-2">
                      <GitCommit size={14} className="text-secondary/70 flex-shrink-0 mt-1" />
                      <span><strong className="text-primary/90">{task.split(':')[0]}:</strong> {task.split(':')[1]}</span>
                    </li>
                ))}
            </ul>
        </div>
    </div>
);


const ArchitecturePage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('why-engine');

  const whyEnginePhases = [
    { phase: "Onboarding Deep Interview", timeline: "Day 0", process: ["Surface goal elicitation", "First-level why", "Second-level why", "Core existential driver extraction", "Founder validation & resonance check"] },
    { phase: "Weekly Meaning Reconnection", timeline: "Every 7 days", process: ["Random task selection", "Generate meaning-bridge: Task → Milestone → Driver", "Deliver at decision point", "Track completion & sentiment"] },
    { phase: "Monthly Purpose Audit", timeline: "Day 30, 60, 90...", process: ["Prompt for purpose alignment (1-10)", "Trigger diagnostic if score < 7", "Branch: Purpose change vs. venture drift", "Offer realignment or pivot protocol"] },
    { phase: "Crisis Meaning Injection", timeline: "When stress detected", process: ["Detect: Declining engagement + sentiment", "Deploy: Emergency meaning reminder", "Format: 'Here's what you're fighting for...'", "Follow-up: 'Does this still matter?'"] }
  ];

  const witnessPhases = [
    { phase: "Daily Observation Layer", timeline: "Continuous", process: ["Silent monitoring of user actions", "Pattern recognition of courage/fear moments", "Tracking 'invisible labor' (e.g., re-writes)", "Emotional state inference from language"] },
    { phase: "Weekly Witness Report", timeline: "Every Friday 5 PM", process: ["Compile 3-5 significant moments", "Format as 'I witnessed...' statements", "Mirror struggle without minimizing", "Celebrate specific micro-courage acts"] },
    { phase: "Milestone Witnessing", timeline: "At each micro-win", process: ["Trigger immediate witness statement", "Format: 'I saw the journey to this moment...'", "Trace back accumulated small acts", "Honor the difficulty and effort"] },
    { phase: "Crisis Witnessing", timeline: "When struggle peaks", process: ["Detect: High stress + low progress", "Deploy: Crisis witness statement", "Acknowledge the full weight of the struggle", "Provide validation, not solutions"] }
  ];
  
  const technicalArchitecture = {
    whyEngine: [
      { icon: Database, title: "Database Schema", content: ["core_drivers (vectorized)", "purpose_audits", "meaning_bridges_log"] },
      { icon: Bot, title: "AI Prompting Strategy", content: ["System Persona: 'Meaning Architect'", "Context: Founder's Core Driver, current milestone, recent struggles", "Output Format: Chain-of-thought meaning-bridge"] },
      { icon: Server, title: "Delivery Mechanism", content: ["Timing: Just-in-time (JIT) via action hooks", "Frequency: Adaptive (1-3 times/week)", "Channel: In-app notification & optional summary email"] }
    ],
    witnessFunction: [
      { icon: Database, title: "Database Schema", content: ["user_actions_stream", "emotional_signals (inferred)", "witness_moments_log"] },
      { icon: Bot, title: "Observation Engine", content: ["Tracks: Task hesitations, draft iterations, near-quits", "Model: LSTM for struggle pattern recognition"] },
      { icon: Code, title: "The Chronicler AI Persona", content: ["Core Directive: 'Witness, do not judge'", "Constraints: No advice, use specific data points", "System Prompt: 'You see invisible labor and make it visible...'"] }
    ]
  };

  const implementationSequence = [
    { sprint: "Sprint 1: Data Infrastructure", tasks: ["Event tracking system: Build the foundational event bus for all user actions", "Hesitation detection: Implement time-between-actions tracking", "Emotional signal pipeline: Create initial sentiment analysis hooks"], icon: Database },
    { sprint: "Sprint 2: Why Engine Core", tasks: ["Onboarding interview flow: Design and build the multi-level why extraction UI", "Meaning-bridge AI prompt: Engineer and test the core prompt for the Meaning Architect", "Purpose audit logic: Implement the monthly questionnaire and diagnostic branching"], icon: Heart },
    { sprint: "Sprint 3: Witness Function Core", tasks: ["Chronicler AI persona: Develop and enforce constraints for the Chronicler AI", "Weekly report generation: Build the back-end system to compile and deliver witness reports", "Moment extraction algorithm: Develop significance scoring to find key moments"], icon: Eye },
    { sprint: "Sprint 4: Integration & Alpha", tasks: ["Connect engines to task system: Link point awards and milestone completions", "Alpha test with 10 founders: Deploy to a controlled group for qualitative feedback", "Iterate on feedback: Refine prompts, UI, and delivery timing based on real-world usage"], icon: TestTube2 }
  ];

  const TabButton: React.FC<{ id: string; label: string; icon: React.ElementType }> = ({ id, label, icon: Icon }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`relative flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-all duration-300 transform hover:-translate-y-0.5 ${
        activeTab === id
          ? 'bg-accent text-black shadow-lg shadow-accent/30'
          : 'bg-background-tertiary text-secondary hover:bg-white/5 hover:text-primary'
      }`}
    >
      <Icon size={18} />
      <span>{label}</span>
    </button>
  );

  return (
    <main className="p-4 sm:p-6 lg:p-8 fade-in relative min-h-screen">
      <NeuralPlexusBackground />
      <div className="relative z-10">
        <div className="flex items-center gap-3 mb-2 fade-in-up" style={{ animationDelay: '100ms' }}>
            <Brain size={30} className="text-accent"/>
            <h1 className="text-3xl font-bold text-primary">Core Architecture</h1>
        </div>
        <p className="text-secondary mb-8 fade-in-up" style={{ animationDelay: '200ms' }}>
            An overview of the human-centric systems that power VentureForge.
        </p>

        <div className="flex gap-3 sm:gap-4 mb-10 flex-wrap fade-in-up" style={{ animationDelay: '300ms' }}>
          <TabButton id="why-engine" label="Why Resilience Engine" icon={Heart} />
          <TabButton id="witness" label="Witness Function" icon={Eye} />
          <TabButton id="technical" label="Technical Architecture" icon={Server} />
          <TabButton id="implementation" label="Implementation" icon={TrendingUp} />
        </div>
        
        <div className="fade-in">
          {activeTab === 'why-engine' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {whyEnginePhases.map((phase, idx) => <PhaseCard key={idx} phase={phase} idx={idx} color="accent-primary" />)}
            </div>
          )}
          {activeTab === 'witness' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {witnessPhases.map((phase, idx) => <PhaseCard key={idx} phase={phase} idx={idx} color="accent-secondary" />)}
            </div>
          )}
          {activeTab === 'technical' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <TechStackColumn title="Why Resilience Engine" icon={Heart} color="accent-primary" data={technicalArchitecture.whyEngine} />
              <TechStackColumn title="Witness Function" icon={Eye} color="accent-secondary" data={technicalArchitecture.witnessFunction} />
            </div>
          )}
          {activeTab === 'implementation' && (
             <div className="relative border-l-2 border-color pl-12 py-4">
                 {implementationSequence.map((sprint, idx) => <TimelineItem key={idx} index={idx} sprint={sprint} />)}
             </div>
          )}
        </div>
      </div>
    </main>
  );
};

export default ArchitecturePage;
