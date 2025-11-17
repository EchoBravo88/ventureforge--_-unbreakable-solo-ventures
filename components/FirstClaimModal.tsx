import React from 'react';
import Modal from './Modal';
import { Flag, Info, Clock, BrainCircuit } from 'lucide-react';

interface FirstClaimModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const FirstClaimModal: React.FC<FirstClaimModalProps> = ({ isOpen, onClose }) => {

  const headerContent = (
    <h2 className="text-xl font-bold flex items-center gap-2">
      <Flag size={22} className="text-accent"/>
      You've Claimed a Prime Blueprint!
    </h2>
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="" headerContent={headerContent}>
      <div className="p-2 space-y-4">
        <p className="text-secondary">
          This venture is now reserved exclusively for you. Here's how the claiming system works:
        </p>
        
        <div className="space-y-3">
            <InfoPoint icon={<Clock size={20}/>} title="14-Day Expiration Timer">
                Your claimed blueprint is held for 14 days. If it remains inactive, it will be released back into the synthesis pool for other founders to discover.
            </InfoPoint>
            <InfoPoint icon={<BrainCircuit size={20}/>} title="How to Keep it Active">
                The timer resets every time you show meaningful engagement. This includes generating AI reports, moving it to your Launchpad, tagging it in a Logbook entry, or using it in the Arena.
            </InfoPoint>
        </div>
        
        <div className="pt-4 flex justify-end">
            <button
              onClick={onClose}
              className="bg-accent text-black font-bold py-2 px-6 rounded-md transition-colors hover:bg-accent-hover"
            >
              I Understand
            </button>
        </div>
      </div>
    </Modal>
  );
};

interface InfoPointProps {
    icon: React.ReactNode;
    title: string;
    children: React.ReactNode;
}
const InfoPoint: React.FC<InfoPointProps> = ({ icon, title, children }) => (
    <div className="flex items-start gap-3 p-3 bg-background-primary rounded-lg border border-color">
        <div className="text-accent flex-shrink-0 mt-1">{icon}</div>
        <div>
            <h4 className="font-semibold text-primary">{title}</h4>
            <p className="text-sm text-secondary">{children}</p>
        </div>
    </div>
);


export default FirstClaimModal;