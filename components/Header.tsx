import React, { useState } from 'react';
import { User, LogOut, Search, Settings, Bell, Flame, MessageSquare, PenSquare } from 'lucide-react';
import { useVenture } from '../contexts/VentureContext';

interface HeaderProps {
  isLoggedIn: boolean;
  onLoginClick: () => void;
  onLogoutClick: () => void;
}

const Header: React.FC<HeaderProps> = React.memo(({ isLoggedIn, onLoginClick, onLogoutClick }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { appMode, setAppMode, founderProfile } = useVenture();

  const handleModeToggle = () => {
    setAppMode(prev => prev === 'guided' ? 'expert' : 'guided');
  };

  return (
    <header className="card-glass border-b border-color sticky top-0 z-40 px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-8">
             <div className="font-heading text-xl text-primary tracking-wide">
                VentureForge Ω
             </div>
             <div id="tutorial-target-expert-mode" className="hidden md:flex items-center space-x-2">
                <label htmlFor="expert-mode-toggle" className="text-xs font-semibold text-secondary cursor-pointer">Expert Mode</label>
                <label className="switch">
                  <input id="expert-mode-toggle" type="checkbox" checked={appMode === 'expert'} onChange={handleModeToggle} />
                  <span className="slider"></span>
                </label>
              </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="hidden md:flex items-center gap-4 card-bg border border-color px-3 py-1.5 rounded-lg">
                <PointDisplay icon={<Flame size={16} className="text-orange-400" />} value={founderProfile.points.forge} label="FORGE" />
                <PointDisplay icon={<MessageSquare size={16} className="text-sky-400" />} value={founderProfile.points.echo} label="ECHO" />
                <PointDisplay icon={<PenSquare size={16} className="text-purple-400" />} value={founderProfile.points.glyph} label="GLYPH" />
            </div>

            {isLoggedIn ? (
              <div className="relative">
                <button onClick={() => setMenuOpen(!menuOpen)} className="flex items-center space-x-2 text-primary p-1 rounded-full hover:bg-white/10">
                   <div className="w-9 h-9 rounded-full bg-accent/20 flex items-center justify-center border-2 border-accent">
                      <span className="font-bold font-heading text-accent">V</span>
                   </div>
                </button>
                {menuOpen && (
                  <div 
                    onMouseLeave={() => setMenuOpen(false)}
                    className="absolute right-0 mt-2 w-56 card-glass border border-color rounded-md shadow-far py-1 z-50">
                    <div className="px-4 py-3 border-b border-color">
                      <p className="text-sm font-semibold text-primary">A. Vance</p>
                      <p className="text-xs text-secondary truncate">founder@ventureforge.io</p>
                    </div>
                    <button
                      onClick={() => { onLogoutClick(); setMenuOpen(false); }}
                      className="w-full text-left flex items-center px-4 py-2 text-sm text-danger-color hover:bg-red-500/10 transition-colors duration-short"
                    >
                      <LogOut strokeWidth={1.5} className="w-4 h-4 mr-2" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={onLoginClick}
                className="btn bg-accent hover:bg-accent-hover text-black font-bold py-2 px-4 rounded-md text-sm"
              >
                Founder Sign In
              </button>
            )}
          </div>
        </div>
    </header>
  );
});

const PointDisplay: React.FC<{ icon: React.ReactNode, value: number, label: string }> = ({ icon, value, label }) => (
    <div className="flex items-center gap-1.5 tooltip">
        {icon}
        <span className="text-sm font-bold text-primary">{value}</span>
        <span className="tooltip-text !-ml-10 !bottom-10">{value} {label} Points</span>
    </div>
);


export default Header;
