
import React, { useState, useRef } from 'react';
import Modal from './components/Modal';
import { termsOfService } from './LegalText';
import { Zap, Target, BarChart3, UserPlus } from 'lucide-react';

interface WelcomeModalProps {
  isOpen: boolean;
  onAccept: () => void;
}

const WelcomeModal: React.FC<WelcomeModalProps> = ({ isOpen, onAccept }) => {
  const [agreed, setAgreed] = useState(false);
  const [canAgree, setCanAgree] = useState(false);
  const termsRef = useRef<HTMLDivElement>(null);

  const handleScroll = () => {
    const el = termsRef.current;
    if (el) {
      const isScrolledToBottom = el.scrollHeight - el.scrollTop <= el.clientHeight + 5;
      if (isScrolledToBottom && !canAgree) {
        setCanAgree(true);
      }
    }
  };

  const headerContent = (
    <h1 className="text-2xl font-heading">
      Welcome to VentureForge{' '}
      <span className="text-accent" style={{ animation: 'pulse-glow 4s ease-in-out infinite' }}>Ω</span>
    </h1>
  );

  return (
    <Modal isOpen={isOpen} onClose={() => {}} title="" headerContent={headerContent} showCloseButton={false}>
      <div className="p-2 space-y-8">
        
        {/* HOW IT WORKS */}
        <div>
          <h2 className="text-lg font-heading text-primary mb-4">How It Works</h2>
          <div className="relative space-y-6">
             {/* Connecting Line */}
            <div className="absolute left-5 top-2 bottom-2 w-0.5 bg-border-color" />
            <InfoStep 
              icon={<Target strokeWidth={1.5} size={24} />} 
              number="1" 
              title="Calibrate Your Profile" 
              description="First, answer a brief questionnaire to calibrate the engine to your unique founder profile. This defines your motivations and strategic style, ensuring every generated venture is hyper-personalized to you." 
            />
            <InfoStep 
              icon={<Zap strokeWidth={1.5} size={24} />} 
              number="2" 
              title="Architect with the Ω Engine" 
              description="Next, our powerful VentureForge Ω Engine synthesizes venture blueprints. It runs thousands of market simulations and strategic stress-tests in real-time, architecting complete, battle-tested ventures hardened for resilience and optimized for your profile." 
            />
            <InfoStep 
              icon={<BarChart3 strokeWidth={1.5} size={24} />} 
              number="3" 
              title="Analyze & Claim Blueprints" 
              description="Finally, analyze the generated blueprints. Dive deep into multi-faceted analytics, from financial projections to risk assessments. When you discover a high-potential venture, claim its 'Prime Blueprint' to reserve it exclusively." 
            />
          </div>
        </div>

        {/* SIGN IN CALLOUT */}
        <div className="p-4 bg-accent/5 border border-accent/20 rounded-lg flex items-center space-x-4">
          <UserPlus strokeWidth={1.5} className="w-6 h-6 text-accent flex-shrink-0" />
          <div>
            <h3 className="font-heading font-semibold text-primary">Establish Your Founder Account</h3>
            <p className="text-sm text-secondary">
              To claim and manage your venture blueprints, you'll need a Founder Account. Signing in creates a secure, private workspace for your most valuable ideas.
            </p>
          </div>
        </div>
        
        {/* TERMS & ACCEPTANCE */}
        <div>
            <h3 className="text-lg font-heading text-primary mb-3">User Agreement</h3>
            <div 
                ref={termsRef}
                onScroll={handleScroll}
                className="text-xs text-secondary h-64 overflow-y-auto p-3 border border-color rounded-md bg-background-primary mb-4" 
                style={{lineHeight: 1.6}}
            >
                <p className="whitespace-pre-wrap">{termsOfService}</p>
            </div>
            <label className={`flex items-center space-x-3 p-1 transition-opacity ${canAgree ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'}`}>
                <input 
                    type="checkbox" 
                    checked={agreed} 
                    onChange={() => canAgree && setAgreed(!agreed)} 
                    disabled={!canAgree}
                    className="h-5 w-5 rounded bg-background-primary border-color text-accent focus:ring-accent accent-accent disabled:accent-gray-600"
                />
                <span className="text-sm text-secondary">I am 18 or older and I have read and agree to the Terms of Service.</span>
            </label>
        </div>

        {/* PRIMARY CTA */}
        <button
          onClick={onAccept}
          disabled={!agreed}
          className="w-full btn bg-accent text-black font-bold py-3 px-4 rounded-md disabled:bg-gray-700 disabled:text-gray-400 disabled:cursor-not-allowed disabled:transform-none"
        >
          Accept & Continue
        </button>
      </div>
    </Modal>
  );
};

const InfoStep: React.FC<{icon: React.ReactNode, number: string, title: string, description: string}> = ({ icon, number, title, description }) => (
    <div className="flex items-start pl-12 relative">
      <div className="absolute left-0 top-0 flex items-center justify-center w-10 h-10 rounded-full bg-background-tertiary border border-color text-accent font-bold font-heading text-lg z-10">
        {number}
      </div>
      <div>
          <h4 className="font-heading font-semibold text-primary text-lg">{title}</h4>
          <p className="text-secondary text-sm">{description}</p>
      </div>
    </div>
)

export default WelcomeModal;