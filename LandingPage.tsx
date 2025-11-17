import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Zap, ShieldCheck, UserCheck, Flame, Cpu, BarChart2, CheckCircle, AlertOctagon, Check, X } from 'lucide-react';
import Modal from './components/Modal';
import { termsOfService } from './LegalText';

interface LandingPageProps {
  onEnter: () => void;
}

const ParadigmItem: React.FC<{ text: string; isPositive: boolean }> = ({ text, isPositive }) => (
  <div className="flex items-center gap-2">
    {isPositive ? (
      <Check size={16} className="text-green-400 flex-shrink-0" />
    ) : (
      <X size={16} className="text-red-400 flex-shrink-0" />
    )}
    <span className={`text-sm ${isPositive ? 'text-primary' : 'text-secondary'}`}>{text}</span>
  </div>
);

const useAnimatedCounter = (end: number, duration: number = 2000, start: number = 0) => {
    const [count, setCount] = useState(start);
    const frameRate = 1000 / 60;
    const totalFrames = Math.round(duration / frameRate);
  
    useEffect(() => {
      let frame = 0;
      const counter = setInterval(() => {
        frame++;
        const progress = frame / totalFrames;
        const currentCount = Math.round(start + (end - start) * progress);
        setCount(currentCount);
  
        if (frame === totalFrames) {
          clearInterval(counter);
        }
      }, frameRate);
      return () => clearInterval(counter);
    }, [end, duration, start, totalFrames]);
  
    return count;
};

const GlitchText: React.FC<{ text: string }> = React.memo(({ text }) => (
    <span className="glitch" data-text={text}>{text}</span>
));

const EngineStatus: React.FC = () => {
    const simulations = useAnimatedCounter(174283, 3000, 172000);
    const signals = useAnimatedCounter(9832, 2500, 9700);
    const hardened = useAnimatedCounter(3485, 2000, 3400);
    const forged = useAnimatedCounter(871, 1500, 850);
  
    return (
      <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="card-glass border border-color rounded-xl p-6 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <StatusItem value={simulations.toLocaleString()} label="Simulations Run (24h)" icon={<Cpu size={24} />} />
            <StatusItem value={signals.toLocaleString()} label="Market Signals Analyzed" icon={<BarChart2 size={24} />} />
            <StatusItem value={hardened.toLocaleString()} label="Resilience Pillars Hardened" icon={<ShieldCheck size={24} />} />
            <StatusItem value={forged.toLocaleString()} label="Blueprints Forged" icon={<Flame size={24} />} />
        </div>
      </section>
    );
};
  
const StatusItem: React.FC<{ value: string; label: string; icon: React.ReactNode }> = ({ value, label, icon }) => (
    <div className="fade-in-up flex flex-col items-center">
        <div className="text-accent mb-2">{icon}</div>
        <p className="text-3xl font-bold text-primary tracking-tighter"><GlitchText text={value} /></p>
        <p className="text-xs text-secondary font-semibold uppercase">{label}</p>
    </div>
);

const ParadigmShift: React.FC = () => (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <h2 className="text-4xl font-bold font-display text-primary mb-4">The Paradigm Shift</h2>
        <p className="text-secondary max-w-2xl mx-auto mb-10">VentureForge Ω replaces the fragile, guesswork-based model of entrepreneurship with a hardened, data-driven architecture. The difference is fundamental.</p>
        
        <div className="flip-card mx-auto">
            <div className="flip-card-inner">
                <div className="flip-card-front card-glass border border-red-500/30 rounded-xl p-8 flex flex-col justify-center items-center bg-dots-red">
                    <h3 className="text-2xl font-bold text-red-400 mb-4 flex items-center gap-2"><AlertOctagon /> The Liability Model</h3>
                    <div className="grid grid-cols-4 gap-x-8 gap-y-4 text-left">
                        <ParadigmItem text="Guesswork-based Strategy" isPositive={false} />
                        <ParadigmItem text="High Capital Burn" isPositive={false} />
                        <ParadigmItem text="Structurally Fragile" isPositive={false} />
                        <ParadigmItem text="High Founder Burnout" isPositive={false} />
                        <ParadigmItem text="Market-Reactive" isPositive={false} />
                        <ParadigmItem text="Scales Complexity" isPositive={false} />
                        <ParadigmItem text="Opaque Operations" isPositive={false} />
                        <ParadigmItem text="Founder as Bottleneck" isPositive={false} />
                        <ParadigmItem text="Single Point of Failure" isPositive={false} />
                        <ParadigmItem text="Low Signal-to-Noise Ratio" isPositive={false} />
                        <ParadigmItem text="Chases Vanity Metrics" isPositive={false} />
                        <ParadigmItem text="No Defensible Moat" isPositive={false} />
                    </div>
                    <p className="text-xs text-secondary mt-6 italic">Hover to see the shift</p>
                </div>
                <div className="flip-card-back card-glass border border-green-500/30 rounded-xl p-8 flex flex-col justify-center items-center bg-dots-green legendary-card">
                    <h3 className="text-2xl font-bold text-green-400 mb-4 flex items-center gap-2"><CheckCircle /> The Resilience Model</h3>
                    <div className="grid grid-cols-4 gap-x-8 gap-y-4 text-left">
                        <ParadigmItem text="Data-Driven Architecture" isPositive={true} />
                        <ParadigmItem text="Capital-Light Operations" isPositive={true} />
                        <ParadigmItem text="Engineered Antifragility" isPositive={true} />
                        <ParadigmItem text="Sustainable Founder Focus" isPositive={true} />
                        <ParadigmItem text="Market-Anticipatory" isPositive={true} />
                        <ParadigmItem text="Scales Simplicity" isPositive={true} />
                        <ParadigmItem text="Radical Transparency" isPositive={true} />
                        <ParadigmItem text="System-Driven Autonomy" isPositive={true} />
                        <ParadigmItem text="Distributed Resilience" isPositive={true} />
                        <ParadigmItem text="High Signal Fidelity" isPositive={true} />
                        <ParadigmItem text="Measures Real Value" isPositive={true} />
                        <ParadigmItem text="Proprietary 'Why' Moat" isPositive={true} />
                    </div>
                </div>
            </div>
        </div>
        <style>{`
            .flip-card {
                background-color: transparent;
                width: 100%;
                max-width: 900px;
                height: 320px;
                perspective: 1000px;
            }
            .flip-card-inner {
                position: relative;
                width: 100%;
                height: 100%;
                text-align: center;
                transition: transform 0.8s;
                transform-style: preserve-3d;
            }
            .flip-card:hover .flip-card-inner {
                transform: rotateY(180deg);
            }
            .flip-card-front, .flip-card-back {
                position: absolute;
                width: 100%;
                height: 100%;
                -webkit-backface-visibility: hidden; /* Safari */
                backface-visibility: hidden;
                border-radius: 0.75rem; /* rounded-xl */
            }
            .flip-card-back {
                transform: rotateY(180deg);
            }
        `}</style>
    </section>
);

export const LandingPage: React.FC<LandingPageProps> = ({ onEnter }) => {
    const [showTerms, setShowTerms] = useState(false);
    const [termsAgreed, setTermsAgreed] = useState(false);
    const termsRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const checkScroll = () => {
            if (termsRef.current) {
                const { scrollTop, scrollHeight, clientHeight } = termsRef.current;
                if (scrollHeight - scrollTop === clientHeight) {
                    setTermsAgreed(true);
                }
            }
        };
        const termsEl = termsRef.current;
        termsEl?.addEventListener('scroll', checkScroll);
        return () => termsEl?.removeEventListener('scroll', checkScroll);
    }, [showTerms]);

    const handleEnter = () => {
        if (termsAgreed) {
            onEnter();
        } else {
            setShowTerms(true);
        }
    };
    
    return (
        <div className="bg-background-primary text-primary font-sans min-h-screen">
            <main>
                <section className="relative text-center py-24 sm:py-32 lg:py-40 px-4 overflow-hidden">
                    <div className="absolute inset-0 bg-dots-pattern opacity-10"></div>
                    <div className="absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-accent/10 to-transparent blur-3xl"></div>
                    
                    <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold font-display tracking-tighter mb-4 fade-in-up">
                        Forge Your <span className="text-accent glitch" data-text="Sovereign">Sovereign</span> Venture
                    </h1>
                    <p className="max-w-2xl mx-auto text-lg md:text-xl text-secondary mb-8 fade-in-up" style={{ animationDelay: '200ms' }}>
                        VentureForge Ω is a venture intelligence engine that architects high-resilience, capital-light business blueprints for solo founders.
                    </p>
                    <div className="fade-in-up" style={{ animationDelay: '400ms' }}>
                        <button onClick={handleEnter} className="btn-primary">
                            <Zap className="mr-2" />
                            Enter The Forge
                        </button>
                    </div>
                </section>
                
                <EngineStatus />
                
                <ParadigmShift />
            </main>
            
            <Modal isOpen={showTerms} onClose={() => setShowTerms(false)} title="Terms of Service">
                <div ref={termsRef} className="h-96 overflow-y-auto p-4 border border-color rounded-md bg-background-secondary text-secondary text-sm">
                    <pre className="whitespace-pre-wrap font-sans">{termsOfService}</pre>
                </div>
                <div className="mt-6 flex justify-end">
                    <button onClick={handleEnter} disabled={!termsAgreed} className="btn-primary disabled:bg-gray-600 disabled:cursor-not-allowed">
                        I Agree & Continue
                    </button>
                </div>
            </Modal>
        </div>
    );
};
