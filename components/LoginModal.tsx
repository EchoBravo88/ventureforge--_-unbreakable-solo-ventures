
import React, { useState } from 'react';
import Modal from './Modal';
import Spinner from './Spinner';
import { Mail, Key, Phone, MessageSquare } from 'lucide-react';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: () => void;
  onGuestLogin: () => void;
}

const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose, onLogin, onGuestLogin }) => {
  const [mode, setMode] = useState<'create' | 'signin'>('create');
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);

  const handleAuthSubmit = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setStep(2);
    }, 1000);
  };

  const handleFinalLogin = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      onLogin();
      // Reset state for next time modal opens
      setStep(1);
      setMode('create');
    }, 1500);
  };
  
  const handleClose = () => {
    setStep(1);
    setMode('create');
    onClose();
  }

  const headerContent = (
    <div className="flex border-b border-color w-full -mb-4">
      <TabButton title="Create Account" isActive={mode === 'create'} onClick={() => setMode('create')} />
      <TabButton title="Sign In" isActive={mode === 'signin'} onClick={() => setMode('signin')} />
    </div>
  );

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="" headerContent={headerContent}>
      <div className="p-4 min-h-[350px]">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-64">
            <Spinner />
            <p className="mt-4 text-secondary">
              {step === 1 ? "Authenticating..." : "Sending 2FA code..."}
            </p>
          </div>
        ) : (
          <>
            {step === 1 && mode === 'create' && (
              <div className="fade-in">
                <h3 className="text-lg font-semibold text-primary mb-1">Create Your Founder Account</h3>
                <p className="text-sm text-secondary mb-4">Establish a secure, private workspace for your ventures.</p>
                <div className="space-y-4">
                  <InputWithIcon icon={<Mail size={20} />} type="email" placeholder="founder@ventureforge.io" />
                  <InputWithIcon icon={<Key size={20} />} type="password" placeholder="Choose a strong password" />
                  <InputWithIcon icon={<Key size={20} />} type="password" placeholder="Confirm password" />
                  <button onClick={handleAuthSubmit} className="w-full bg-accent text-black font-bold py-2 px-4 rounded-md transition bg-accent-hover">
                    Create Account
                  </button>
                </div>
                <div className="relative my-4 text-center">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-color"></div>
                  </div>
                  <div className="relative inline-block px-2 bg-background-secondary text-xs text-secondary">OR</div>
                </div>
                <button onClick={onGuestLogin} className="w-full bg-background-tertiary border border-color text-secondary font-bold py-2 px-4 rounded-md transition hover:bg-white/5 hover:text-primary">
                    Continue as Guest
                 </button>
              </div>
            )}
             {step === 1 && mode === 'signin' && (
              <div className="fade-in">
                <h3 className="text-lg font-semibold text-primary mb-1">Sign In</h3>
                <p className="text-sm text-secondary mb-4">Welcome back, founder.</p>
                <div className="space-y-4">
                  <InputWithIcon icon={<Mail size={20} />} type="email" placeholder="founder@ventureforge.io" />
                  <InputWithIcon icon={<Key size={20} />} type="password" placeholder="••••••••" />
                  <button onClick={handleAuthSubmit} className="w-full bg-accent text-black font-bold py-2 px-4 rounded-md transition bg-accent-hover">
                    Sign In
                  </button>
                </div>
              </div>
            )}
            {step === 2 && (
              <div className="fade-in">
                <h3 className="text-lg font-semibold text-primary mb-4">Two-Factor Authentication (2FA)</h3>
                 <p className="text-sm text-secondary mb-4">For your security, please enter your phone number to receive a verification code. (This is a simulation, any input will work).</p>
                <div className="space-y-4">
                  <InputWithIcon icon={<Phone size={20} />} type="tel" placeholder="+1 (555) 123-4567" />
                  <InputWithIcon icon={<MessageSquare size={20} />} type="text" placeholder="123456" />
                  <button onClick={handleFinalLogin} className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-md transition">
                    Verify & Access Forge
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </Modal>
  );
};

const TabButton: React.FC<{title: string; isActive: boolean; onClick: () => void}> = ({ title, isActive, onClick }) => (
  <button
    onClick={onClick}
    className={`px-4 py-3 text-sm font-semibold transition-colors border-b-2 ${
      isActive ? 'border-accent text-accent' : 'border-transparent text-secondary hover:text-primary'
    }`}
  >
    {title}
  </button>
);

const InputWithIcon: React.FC<{icon: React.ReactNode, type: string, placeholder: string}> = ({icon, type, placeholder}) => (
    <div>
        <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-secondary">
             {icon}
            </div>
            <input type={type} placeholder={placeholder} className="w-full pl-10 pr-3 py-2 bg-background-primary border border-color rounded-md focus:outline-none focus:ring-2 focus:ring-accent" />
        </div>
    </div>
);


export default LoginModal;