import React, { useState, useEffect, useMemo } from 'react';
import { useVenture } from './contexts/VentureContext';
import InputCriteria from './components/InputCriteria';
import { Settings, HelpCircle, User, Zap, Award, Flame, MessageSquare, PenSquare, Bookmark, Book } from 'lucide-react';
import { getApiMode, setApiMode, ApiMode } from './services/apiModeManager';
import { ACHIEVEMENTS } from './data/achievements';
import * as Lucide from 'lucide-react';

const ProfilePage: React.FC = () => {
  const { startTutorial, founderProfile, claimedVentures } = useVenture();
  const [apiMode, setApiModeState] = useState<ApiMode>(getApiMode());

  const totalPoints = useMemo(() => 
    founderProfile.points.forge + founderProfile.points.echo + founderProfile.points.glyph,
    [founderProfile.points]
  );

  const currentTier = useMemo(() => {
    if (totalPoints > 1000) return { name: 'Platinum', color: 'text-cyan-400' };
    if (totalPoints > 500) return { name: 'Gold', color: 'text-yellow-400' };
    if (totalPoints > 100) return { name: 'Silver', color: 'text-gray-300' };
    return { name: 'Bronze', color: 'text-orange-400' };
  }, [totalPoints]);

  const earnedAchievements = useMemo(() => 
      ACHIEVEMENTS.filter(ach => ach.threshold(founderProfile.points, claimedVentures)),
      [founderProfile.points, claimedVentures]
  );

  useEffect(() => {
    const handleModeChange = (event: CustomEvent) => {
        setApiModeState(event.detail.mode);
    };
    window.addEventListener('api-mode-changed', handleModeChange as EventListener);
    return () => window.removeEventListener('api-mode-changed', handleModeChange as EventListener);
  }, []);

  const handleSetMode = (mode: ApiMode) => {
    setApiMode(mode);
  };
  
  return (
    <main className="p-4 sm:p-6 lg:p-8 fade-in">
      <h1 className="text-3xl font-bold text-primary mb-8 flex items-center gap-3">
        <Settings size={30} className="text-accent"/>
        Founder Settings
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        <div className="lg:col-span-2 space-y-8">
            <div className="card-bg border border-color rounded-lg p-6">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <User size={20} className="text-secondary"/>
                Founder Profile Criteria
              </h2>
              <p className="text-sm text-secondary mb-6">
                Adjust these settings to refine the venture generation process. Changes are saved automatically and will be used for all future forging sessions.
              </p>
              <InputCriteria />
            </div>

            <div className="card-bg border border-color rounded-lg p-6">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Award size={20} className="text-secondary"/>
                Founder Progression
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold text-primary mb-3">Ω Points</h3>
                  <div className="space-y-3">
                    <PointCard icon={<Flame size={24} className="text-orange-400"/>} type="FORGE" value={founderProfile.points.forge} description="Progression Points for core actions." />
                    <PointCard icon={<MessageSquare size={24} className="text-sky-400"/>} type="ECHO" value={founderProfile.points.echo} description="Social Points for sharing and influence." />
                    <PointCard icon={<PenSquare size={24} className="text-purple-400"/>} type="GLYPH" value={founderProfile.points.glyph} description="Narrative Points for identity and story." />
                  </div>
                  <div className="mt-4 text-center">
                    <span className="text-sm font-semibold">Tier: </span>
                    <span className={`font-bold ${currentTier.color}`}>{currentTier.name}</span>
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-primary mb-3">Achievements</h3>
                  <div className="space-y-2">
                    {earnedAchievements.length > 0 ? earnedAchievements.map(ach => {
                      const Icon = (Lucide as any)[ach.icon] || HelpCircle;
                      return (
                        <div key={ach.id} className="flex items-center gap-3 p-2 bg-background-tertiary rounded-md">
                          <Icon size={20} className="text-accent-secondary" />
                          <div>
                            <p className="font-semibold text-sm text-primary">{ach.title}</p>
                            <p className="text-xs text-secondary">{ach.description}</p>
                          </div>
                        </div>
                      )
                    }) : <p className="text-sm text-secondary text-center py-8">No achievements unlocked yet.</p>}
                  </div>
                </div>
              </div>
            </div>
        </div>
        
        <div className="lg:col-span-1 space-y-8">
            <div className="card-bg border border-color rounded-lg p-6">
                 <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                    <Zap size={20} className="text-secondary"/>
                    API Performance
                 </h2>
                 <p className="text-sm text-secondary mb-4">
                    Choose between model quality or generation speed. The app will automatically switch to 'Speed' if high latency is detected.
                 </p>
                 <div className="space-y-2">
                    <button onClick={() => handleSetMode('quality')} className={`w-full text-left p-3 rounded-md border text-sm transition-colors ${apiMode === 'quality' ? 'bg-accent/20 border-accent' : 'bg-background-tertiary border-color hover:border-white/50'}`}>
                        <strong className="text-primary">Quality (gemini-2.5-pro)</strong>
                        <p className="text-xs text-secondary mt-1">Highest quality analysis. May be slower.</p>
                    </button>
                    <button onClick={() => handleSetMode('speed')} className={`w-full text-left p-3 rounded-md border text-sm transition-colors ${apiMode === 'speed' ? 'bg-accent/20 border-accent' : 'bg-background-tertiary border-color hover:border-white/50'}`}>
                        <strong className="text-primary">Speed (gemini-2.5-flash)</strong>
                        <p className="text-xs text-secondary mt-1">Faster generation. Ideal for quick iteration.</p>
                    </button>
                 </div>
            </div>

            <div className="card-bg border border-color rounded-lg p-6">
                 <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                    <HelpCircle size={20} className="text-secondary"/>
                    Help & Support
                 </h2>
                 <p className="text-sm text-secondary mb-4">
                    Need a refresher on how the VentureForge platform works? You can restart the guided tour at any time.
                 </p>
                 <button 
                    onClick={startTutorial}
                    className="w-full bg-accent-secondary text-black font-bold py-2 px-4 rounded-md transition-transform duration-150 hover:scale-105"
                 >
                    Relaunch Guided Tour
                 </button>
            </div>
        </div>

      </div>
    </main>
  );
};

const PointCard: React.FC<{icon: React.ReactNode, type: string, value: number, description: string}> = ({icon, type, value, description}) => (
  <div className="flex items-center gap-4 bg-background-primary p-3 rounded-lg border border-color">
    {icon}
    <div>
      <p className="font-bold text-lg text-primary">{value} <span className="text-sm font-semibold text-secondary">{type}</span></p>
      <p className="text-xs text-secondary">{description}</p>
    </div>
  </div>
)

export default ProfilePage;
