import React, { useState, useEffect, useMemo } from 'react';
import { BrainCircuit, Scale, Zap, ShieldCheck, Flame } from 'lucide-react';

const SYNTHESIS_STEPS = [
  { text: 'DECONSTRUCTING FOUNDER PROFILE', duration: 2500, icon: <BrainCircuit className="w-full h-full" /> },
  { text: 'RUNNING MARKET SIMULATIONS', duration: 3000, icon: <Scale className="w-full h-full" /> },
  { text: 'HARDENING RESILIENCE PILLARS', duration: 2000, icon: <ShieldCheck className="w-full h-full" /> },
  { text: 'CALIBRATING RISK ANALYSIS', duration: 2500, icon: <Zap className="w-full h-full" /> },
  { text: 'ARCHITECTING VENTURE BLUEPRINTS', duration: 1500, icon: <Flame className="w-full h-full" /> },
];

const GLITCH_MESSAGES = [
    "Reticulating Splines... Uh Oh.",
    "Re-calibrating the Noosphere...",
    "Herding rogue algorithms...",
    "Querying the Akashic Records...",
    "Polishing the UX with cosmic rays...",
];

const SynthesisView: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [displayText, setDisplayText] = useState(SYNTHESIS_STEPS[0].text);

  useEffect(() => {
    if (currentStep >= SYNTHESIS_STEPS.length) return;

    const showGlitch = Math.random() < 0.2;
    if (showGlitch) {
      const glitchText = GLITCH_MESSAGES[Math.floor(Math.random() * GLITCH_MESSAGES.length)];
      setDisplayText(glitchText);
      const glitchTimeout = setTimeout(() => {
        if(SYNTHESIS_STEPS[currentStep]){
             setDisplayText(SYNTHESIS_STEPS[currentStep].text);
        }
      }, 800);
       return () => clearTimeout(glitchTimeout);
    } else {
       setDisplayText(SYNTHESIS_STEPS[currentStep].text);
    }

    const stepTimeout = setTimeout(() => {
      setCurrentStep(prev => prev + 1);
    }, SYNTHESIS_STEPS[currentStep].duration);

    return () => clearTimeout(stepTimeout);
  }, [currentStep]);
  
  const activeStep = SYNTHESIS_STEPS[Math.min(currentStep, SYNTHESIS_STEPS.length - 1)];

  return (
    <div className="card-glass rounded-xl shadow-lg p-8 text-center flex flex-col items-center justify-center h-full relative overflow-hidden">
      <div className="absolute inset-0 opacity-20">
        <ParticleStorm />
      </div>
      <div className="w-16 h-16 text-accent mb-4 animate-pulse z-10">
        {activeStep.icon}
      </div>
      <h3 className="text-lg font-bold text-primary tracking-widest uppercase z-10">
        {displayText}
      </h3>
      <p className="text-secondary text-sm mt-1 z-10">Running synthesis protocols...</p>
      
      <div className="w-full max-w-md mt-8 z-10">
         <div className="h-2 w-full bg-background-primary rounded-full overflow-hidden border border-color">
            <div 
              className="bg-accent h-full rounded-full" 
              style={{ 
                width: `100%`, 
                transition: `transform ${activeStep.duration}ms linear`,
                transform: `translateX(-100%)`,
                animation: `slide-in ${activeStep.duration}ms linear forwards`,
              }}
            ></div>
        </div>
      </div>
      <style>{`
        @keyframes slide-in {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(0); }
        }
      `}</style>
    </div>
  );
};

const ParticleStorm: React.FC = () => {
    const particles = useMemo(() => Array.from({ length: 50 }).map((_, i) => {
        const style: React.CSSProperties = {
            position: 'absolute',
            width: `${Math.random() * 2 + 1}px`,
            height: `${Math.random() * 2 + 1}px`,
            backgroundColor: 'var(--accent-primary)',
            borderRadius: '50%',
            top: `${Math.random() * 100}%`,
            left: `${Math.random() * 100}%`,
            animation: `fly ${Math.random() * 10 + 5}s linear infinite`,
            animationDelay: `-${Math.random() * 15}s`,
            opacity: Math.random() * 0.5 + 0.2,
        };
        return <div key={i} style={style}></div>;
    }), []);

    return <>
        {particles}
        <style>{`
            @keyframes fly {
                0% { transform: translate(0, 0); }
                25% { transform: translate(${Math.random() * 200 - 100}px, ${Math.random() * 200 - 100}px); }
                50% { transform: translate(${Math.random() * 200 - 100}px, ${Math.random() * 200 - 100}px); }
                75% { transform: translate(${Math.random() * 200 - 100}px, ${Math.random() * 200 - 100}px); }
                100% { transform: translate(0, 0); }
            }
        `}</style>
    </>;
};

export default SynthesisView;