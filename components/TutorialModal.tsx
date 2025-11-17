
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useVenture } from '../contexts/VentureContext';

interface TutorialModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const tutorialSteps = [
  {
    targetId: 'tutorial-target-venture-criteria',
    title: 'Welcome to the Forge!',
    content: "This is your control panel. Adjust your profile here to influence the AI. The ventures generated will be tailored to these criteria.",
    position: 'top-start'
  },
  {
    targetId: 'tutorial-target-generate-button',
    title: 'Architect Blueprints',
    content: "When you're ready, click here. The Ω Engine will architect two unique venture blueprints based on your profile and real-time market data.",
    position: 'top'
  },
  {
    targetId: 'tutorial-target-venture-card',
    title: 'Analyze the Blueprint',
    content: "Generated ventures appear here. Each card is a dashboard with a visual 'fingerprint' and key performance indicators (KPIs) to help you make a quick assessment.",
    position: 'left-start'
  },
  {
    targetId: 'tutorial-target-claim-button',
    title: 'Claim Your Ventures',
    content: "If a venture looks promising, claim it! This reserves the unique 'Prime Blueprint' for you for 14 days. Watch for high-rarity ventures (Rare, Epic, Legendary) as they represent unique opportunities.",
    position: 'bottom'
  },
  {
    targetId: 'tutorial-target-claimed-ventures',
    title: 'Manage Claimed Ventures',
    content: "This is your workbench for claimed ideas. Interact with them here or in the 'Claimed Ventures' page to keep their 14-day timer active.",
    position: 'left-start'
  },
  {
    targetId: 'tutorial-target-side-nav',
    title: 'Explore the Platform',
    content: "Use this navigation bar to access all of VentureForge's powerful tools, including your full list of Claimed Ventures, the Arena for comparing ventures, and more.",
    position: 'right-start'
  },
  {
    targetId: 'tutorial-target-architecture-nav',
    title: 'Understand the Philosophy',
    content: "This section reveals the core human-centric systems powering VentureForge. Understanding this architecture will help you get the most out of the platform.",
    position: 'right-start'
  },
  {
    targetId: 'tutorial-target-expert-mode',
    title: 'Unlock Expert Mode',
    content: "Toggle this switch to unlock Expert Mode. This reveals advanced pages like the Arena, Launchpad, Logbook, and Signals for deeper analysis, and makes the UI more data-dense for power users.",
    position: 'bottom-end'
  },
   {
    targetId: 'tutorial-target-settings-nav',
    title: 'Relaunch The Tour',
    content: "You can relaunch this guided tour anytime from the Settings page. Now, go forth and build.",
    position: 'right-end'
  },
];

const GuidedTour: React.FC<TutorialModalProps> = ({ isOpen, onClose }) => {
  const [step, setStep] = useState(0);
  const [style, setStyle] = useState<React.CSSProperties>({});
  const [panelStyle, setPanelStyle] = useState<React.CSSProperties>({});
  const { addNotification } = useVenture();
  const timeoutRef = useRef<number | null>(null);

  const currentStep = tutorialSteps[step];
  
  const handleFinish = useCallback(() => {
    if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
    }
    setStep(0);
    onClose();
  }, [onClose]);

  const updatePosition = useCallback((targetElement: HTMLElement) => {
      const rect = targetElement.getBoundingClientRect();
      
      const highlightStyle: React.CSSProperties = {
        position: 'fixed',
        top: `${rect.top - 4}px`,
        left: `${rect.left - 4}px`,
        width: `${rect.width + 8}px`,
        height: `${rect.height + 8}px`,
        outline: '2px solid var(--accent-primary)',
        boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.7)',
        borderRadius: '8px',
        transition: 'all 0.3s ease-in-out',
        zIndex: 10000,
        pointerEvents: 'none',
      };
      setStyle(highlightStyle);

      const panelW = 350;
      const margin = 16;
      let pStyle: React.CSSProperties = {};
      
      if (currentStep.position?.includes('top')) pStyle.top = `${rect.bottom + margin}px`;
      if (currentStep.position?.includes('bottom')) pStyle.top = `${rect.top - panelW/2}px`;
      if (currentStep.position?.includes('left')) pStyle.left = `${rect.right + margin}px`;
      if (currentStep.position?.includes('right')) pStyle.left = `${rect.left - panelW - margin}px`;

      // Handle alignment
      if (currentStep.position?.includes('-start')) {
          if ('top' in pStyle) pStyle.left = `${rect.left}px`;
          else if ('left' in pStyle) pStyle.top = `${rect.top}px`;
      } else if (currentStep.position?.includes('-end')) {
          if ('top' in pStyle) pStyle.left = `${rect.right - panelW}px`;
          else if ('left' in pStyle) pStyle.top = `${rect.bottom - panelW/2}px`;
      } else { // Center align by default
          if ('top' in pStyle) pStyle.left = `${rect.left + rect.width / 2 - panelW / 2}px`;
          else if ('left' in pStyle) pStyle.top = `${rect.top + rect.height / 2 - panelW/2.5}px`;
      }

      // Boundary checks to keep panel on screen
      const finalLeft = Math.max(margin, Math.min(parseFloat(pStyle.left as string), window.innerWidth - panelW - margin));
      const finalTop = Math.max(margin, Math.min(parseFloat(pStyle.top as string), window.innerHeight - 200 - margin));

      setPanelStyle({
          position: 'fixed',
          width: `${panelW}px`,
          zIndex: 10001,
          left: `${finalLeft}px`,
          top: `${finalTop}px`,
      });

  }, [currentStep]);

  useEffect(() => {
    if (!isOpen || !currentStep) {
        setStyle({});
        return;
    }

    const findAndSetPosition = (retriesLeft = 20) => {
        const targetElement = document.getElementById(currentStep.targetId);

        if (targetElement && targetElement.getBoundingClientRect().width > 0) {
            updatePosition(targetElement);
            const resizeObserver = new ResizeObserver(() => updatePosition(targetElement));
            resizeObserver.observe(targetElement);
            
            // Cleanup observer when step changes
            return () => resizeObserver.disconnect();
        } else {
            if (retriesLeft > 0) {
                timeoutRef.current = window.setTimeout(() => findAndSetPosition(retriesLeft - 1), 100);
            } else {
                console.error(`Guided Tour: Could not find element with ID "${currentStep.targetId}".`);
                addNotification('The Guided Tour encountered an issue and had to close.', 'error');
                handleFinish();
            }
        }
    };

    const cleanup = findAndSetPosition();

    return () => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        if (cleanup) cleanup();
    };
  }, [isOpen, step, currentStep, updatePosition, handleFinish, addNotification]);

  if (!isOpen || Object.keys(style).length === 0) return null;
  
  const handleNext = () => setStep(s => Math.min(s + 1, tutorialSteps.length - 1));
  const handlePrev = () => setStep(s => Math.max(s - 1, 0));

  return (
    <div className="fixed inset-0 z-[10000]">
      <div style={style}></div>
      
      <div style={panelStyle}>
        <div className="card-glass border border-color rounded-lg p-4 shadow-2xl fade-in">
          <h3 className="font-bold text-lg text-primary mb-2">{currentStep.title}</h3>
          <p className="text-sm text-secondary">{currentStep.content}</p>
          <div className="flex justify-between items-center mt-4">
            <span className="text-xs text-secondary">{step + 1} / {tutorialSteps.length}</span>
            <div className="space-x-2">
              <button onClick={handleFinish} className="text-xs font-semibold py-1 px-3 rounded-md text-secondary hover:text-primary">Skip</button>
              {step > 0 && <button onClick={handlePrev} className="text-xs font-semibold py-1 px-3 rounded-md bg-background-tertiary border border-color hover:bg-white/5">Back</button>}
              {step < tutorialSteps.length - 1 ? (
                <button onClick={handleNext} className="text-xs font-semibold py-1 px-3 rounded-md bg-accent text-black hover:bg-accent-hover">Next</button>
              ) : (
                <button onClick={handleFinish} className="text-xs font-semibold py-1 px-3 rounded-md bg-accent text-black hover:bg-accent-hover">Finish</button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GuidedTour;