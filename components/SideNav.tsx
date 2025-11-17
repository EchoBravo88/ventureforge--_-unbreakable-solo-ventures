import React, { ReactNode } from 'react';
import { LayoutGrid, BarChart3, Settings, HelpCircle, Swords, Flame, Book, Webhook, Brain, ShieldHalf } from 'lucide-react';
import { Page, AppMode } from '../types';
import { useVenture } from '../contexts/VentureContext';

interface SideNavProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
}

const SideNav: React.FC<SideNavProps> = React.memo(({ currentPage, onNavigate }) => {
  const { appMode } = useVenture();

  const navItems = [
    { page: 'generator', icon: <LayoutGrid size={24} />, label: 'Generator' },
    { page: 'claimed_ventures', icon: <BarChart3 size={24} />, label: 'Claimed' },
    { page: 'arena', icon: <Swords size={24} />, label: 'Arena', expertOnly: true },
    { page: 'launchpad', icon: <Flame size={24} />, label: 'Launchpad', expertOnly: true },
    { page: 'logbook', icon: <Book size={24} />, label: 'Logbook', expertOnly: true },
    { page: 'signals', icon: <Webhook size={24} />, label: 'Signals', expertOnly: true },
    { page: 'command', icon: <ShieldHalf size={24} />, label: 'Command', expertOnly: true },
    { page: 'architecture', icon: <Brain size={24} />, label: 'Architecture', id: 'tutorial-target-architecture-nav' },
    { page: 'knowledge', icon: <HelpCircle size={24} />, label: 'Knowledge' },
  ];

  const visibleNavItems = navItems.filter(item => appMode === 'expert' || !item.expertOnly);

  return (
    <aside id="tutorial-target-side-nav" className="w-20 bg-background-secondary border-r border-color flex-col items-center py-6 hidden lg:flex">
      <div className="w-10 h-10 rounded-lg bg-accent flex items-center justify-center mb-12 shadow-lg shadow-accent/20">
        <span className="font-black text-2xl text-black">V</span>
      </div>
      <nav className="flex flex-col items-center space-y-1">
        {visibleNavItems.map(item => (
            <NavItem 
                key={item.page}
                id={item.id}
                icon={item.icon} 
                label={item.label} 
                active={currentPage === item.page} 
                onClick={() => onNavigate(item.page)} 
            />
        ))}
      </nav>
       <div className="mt-auto">
         <NavItem id="tutorial-target-settings-nav" icon={<Settings size={24} />} label="Settings" active={currentPage === 'settings'} onClick={() => onNavigate('settings')} />
       </div>
    </aside>
  );
});

interface NavItemProps {
  icon: ReactNode;
  label: string;
  active?: boolean;
  onClick?: () => void;
  disabled?: boolean;
  id?: string;
}

const NavItem: React.FC<NavItemProps> = React.memo(({ icon, label, active, onClick, disabled, id }) => (
  <button 
    id={id}
    onClick={onClick}
    disabled={disabled}
    className={`relative flex flex-col items-center justify-center w-16 h-16 rounded-lg transition-colors duration-200 ${
      active ? 'text-accent' : 'text-secondary hover:bg-white/5 hover:text-primary'
    } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    aria-label={label}
    title={label}
  >
    {active && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-accent rounded-r-full"></div>}
    {icon}
    <span className="text-xs mt-1">{label}</span>
  </button>
));


export default SideNav;