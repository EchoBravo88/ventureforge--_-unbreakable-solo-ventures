import React, { useState, useEffect, useCallback } from 'react';
import { Page, Venture, FounderProfile, Notification, JournalEntry, AppMode, SovereignEvent } from './types';
import { VentureProvider } from './contexts/VentureContext';
import { v4 as uuidv4 } from 'uuid';
import { setApiMode, ApiMode } from './services/apiModeManager';
import * as pointsService from './services/pointsService';
import { calculateMARHash } from './services/dataUtils';

// Import Pages
import { LandingPage } from './LandingPage';
import GeneratorView from './GeneratorView';
import ClaimedVenturesPage from './ClaimedVenturesPage';
import ProfilePage from './ProfilePage';
import KnowledgePage from './KnowledgePage';
import ArenaPage from './ArenaPage';
import LaunchpadPage from './LaunchpadPage';
import LogbookPage from './LogbookPage';
import MarketSignalsPage from './MarketSignalsPage';
import ArchitecturePage from './ArchitecturePage';
import CommandPage from './CommandPage';

// Import Components
import SideNav from './components/SideNav';
import Header from './components/Header';
import LoginModal from './components/LoginModal';
import WelcomeModal from './WelcomeModal';
import OnboardingQuestionnaireModal from './components/OnboardingQuestionnaireModal';
import GuidedTour from './components/TutorialModal';
import NotificationCenter from './components/NotificationCenter';
import FirstClaimModal from './components/FirstClaimModal';

// Obsolescence Clause: Define the application's end-of-life date.
const SUNSET_EPOCH = new Date('2025-12-31T23:59:59Z').getTime();

const App: React.FC = () => {
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [currentPage, setCurrentPage] = useState<Page>('generator');
    const [founderProfile, setFounderProfile] = useState<FounderProfile>({
        focusAreas: ['AI/ML'],
        riskTolerance: 50,
        industryExperience: 'Beginner',
        skillSets: ['Marketing', 'No-Code Development'],
        points: { forge: 0, echo: 0, glyph: 0 },
    });
    const [claimedVentures, setClaimedVentures] = useState<Venture[]>([]);
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
    const [sovereignEvents, setSovereignEvents] = useState<SovereignEvent[]>([]);
    const [crucibleVenture, setCrucibleVenture] = useState<Venture | null>(null);
    const [appMode, setAppMode] = useState<AppMode>('guided');

    const [showLoginModal, setShowLoginModal] = useState(false);
    const [showWelcomeModal, setShowWelcomeModal] = useState(false);
    const [showOnboardingModal, setShowOnboardingModal] = useState(false);
    const [showFirstClaimModal, setShowFirstClaimModal] = useState(false);
    const [showTutorial, setShowTutorial] = useState(false);

    const isExpired = Date.now() > SUNSET_EPOCH;

    useEffect(() => {
        try {
            const savedVentures = localStorage.getItem('claimedVentures');
            if (savedVentures) setClaimedVentures(JSON.parse(savedVentures));

            const savedProfile = localStorage.getItem('founderProfile');
            if (savedProfile) {
                const profile = JSON.parse(savedProfile);
                if (!profile.points) {
                    profile.points = pointsService.getPoints();
                }
                setFounderProfile(profile);
            } else {
                setFounderProfile(prev => ({ ...prev, points: pointsService.getPoints() }));
            }

            const savedJournal = localStorage.getItem('journalEntries');
            if (savedJournal) setJournalEntries(JSON.parse(savedJournal));
            
            const savedSovereignEvents = localStorage.getItem('sovereignEvents');
            if (savedSovereignEvents) setSovereignEvents(JSON.parse(savedSovereignEvents));

            const savedCrucible = localStorage.getItem('crucibleVenture');
            if (savedCrucible) setCrucibleVenture(JSON.parse(savedCrucible));
            
            const savedAppMode = localStorage.getItem('appMode');
            if(savedAppMode) setAppMode(savedAppMode as AppMode);

        } catch (error) {
            console.error("Failed to load data from localStorage", error);
        }
    }, []);

    const saveData = (key: string, data: any) => {
        try {
            localStorage.setItem(key, JSON.stringify(data));
        } catch (error) {
            console.error(`Failed to save ${key} to localStorage`, error);
        }
    };
    
    useEffect(() => { saveData('claimedVentures', claimedVentures) }, [claimedVentures]);
    useEffect(() => { saveData('founderProfile', founderProfile) }, [founderProfile]);
    useEffect(() => { saveData('journalEntries', journalEntries) }, [journalEntries]);
    useEffect(() => { saveData('sovereignEvents', sovereignEvents) }, [sovereignEvents]);
    useEffect(() => { saveData('crucibleVenture', crucibleVenture) }, [crucibleVenture]);
    useEffect(() => { saveData('appMode', appMode) }, [appMode]);
    useEffect(() => { pointsService.savePoints(founderProfile.points) }, [founderProfile.points]);


    const addNotification = useCallback((message: string, type: Notification['type'] = 'info') => {
        const newNotification: Notification = { id: uuidv4(), message, type };
        setNotifications(prev => [newNotification, ...prev]);
    }, []);

    const awardPoints = useCallback((actionId: string) => {
        setFounderProfile(prev => {
            const newPoints = pointsService.awardPoints(prev.points, actionId);
            return { ...prev, points: newPoints };
        });
    }, []);

    const calculateEnergyCost = (status: SovereignEvent['status']): number => {
        switch (status) {
            case 'BREACH': return 0.008;
            case 'MISALIGNED': return 0.002;
            case 'IDEAL': return 0.0005;
            default: return 0.0001;
        }
    };

    const addSovereignEvent = useCallback((event: Omit<SovereignEvent, 'id' | 'mar_hash'>) => {
        const eventToSign = { ...event, timestamp: new Date().toISOString() };
        const newEvent: SovereignEvent = {
            id: uuidv4(),
            ...eventToSign,
            mar_hash: calculateMARHash(eventToSign),
            energy_kwh: calculateEnergyCost(event.status),
        };
        setSovereignEvents(prev => [newEvent, ...prev.slice(0, 49)]); // Keep max 50 events
    }, []);


    // Anti-Fragility: Listen for high latency events from services.
    useEffect(() => {
        const handleHighLatency = () => {
            setApiMode('speed');
            addNotification('High API latency detected. Switching to a faster model for subsequent requests.', 'info');
        };
        window.addEventListener('high-latency-detected', handleHighLatency);
        return () => window.removeEventListener('high-latency-detected', handleHighLatency);
    }, [addNotification]);


    const handleEnterApp = () => {
      const hasWelcomed = localStorage.getItem('hasWelcomed');
      if (!hasWelcomed) {
        setShowWelcomeModal(true);
      } else {
        setShowLoginModal(true);
      }
    };

    const handleLogin = () => {
        setIsLoggedIn(true);
        setShowLoginModal(false);
        const hasOnboarded = localStorage.getItem('hasOnboarded');
        if (!hasOnboarded) {
          setShowOnboardingModal(true);
        }
    };
    
    const handleGuestLogin = () => {
        setIsLoggedIn(true);
        setShowLoginModal(false);
        addNotification("You are using a guest account. Your data is saved locally and will not be available on other devices.", 'info');
    };

    const handleLogout = () => {
        setIsLoggedIn(false);
        setCurrentPage('generator');
    }

    const handleAcceptWelcome = () => {
        setShowWelcomeModal(false);
        setShowLoginModal(true);
        localStorage.setItem('hasWelcomed', 'true');
    };

    const handleOnboardingSubmit = (answers: { [key: string]: string | number } | null) => {
        if (answers) {
            setFounderProfile(prev => ({ ...prev, onboardingAnswers: answers }));
        }
        setShowOnboardingModal(false);
        localStorage.setItem('hasOnboarded', 'true');
        startTutorial();
    };

    const startTutorial = useCallback(() => {
      setShowTutorial(true);
    }, []);

    const removeNotification = useCallback((id: string) => {
        setNotifications(prev => prev.filter(n => n.id !== id));
    }, []);

    const onClaimVenture = useCallback((ventureToClaim: Venture) => {
        setClaimedVentures(prev => {
            if (prev.some(v => v.id === ventureToClaim.id)) {
                addNotification(`"${ventureToClaim.ventureName}" is already claimed.`, 'info');
                return prev;
            }
            if (prev.length === 0) {
                setShowFirstClaimModal(true);
            }
            addNotification(`Claimed "${ventureToClaim.ventureName}"! +20 FORGE`, 'success');
            awardPoints('CLAIM_VENTURE');
            return [...prev, { ...ventureToClaim, isClaimed: true, lastActive: Date.now() }];
        });
    }, [addNotification, awardPoints]);
    
    const updateVentureActivity = useCallback((ventureId: string) => {
        setClaimedVentures(prev => prev.map(v => v.id === ventureId ? { ...v, lastActive: Date.now() } : v));
    }, []);

    const renderPage = () => {
        switch (currentPage) {
            case 'generator': return <GeneratorView />;
            case 'claimed_ventures': return <ClaimedVenturesPage onNavigate={setCurrentPage} />;
            case 'settings': return <ProfilePage />;
            case 'knowledge': return <KnowledgePage />;
            case 'arena': return <ArenaPage />;
            case 'launchpad': return <LaunchpadPage onNavigate={setCurrentPage} />;
            case 'logbook': return <LogbookPage />;
            case 'signals': return <MarketSignalsPage />;
            case 'architecture': return <ArchitecturePage />;
            case 'command': return <CommandPage />;
            default: return <GeneratorView />;
        }
    };
    
    const contextValue = {
        founderProfile, setFounderProfile,
        claimedVentures, setClaimedVentures,
        notifications, addNotification, removeNotification,
        updateVentureActivity, startTutorial,
        journalEntries, setJournalEntries,
        crucibleVenture, setCrucibleVenture,
        appMode, setAppMode,
        onClaimVenture,
        awardPoints,
        sovereignEvents, addSovereignEvent,
    };

    if (!isLoggedIn) {
        return (
            <>
                <LandingPage onEnter={handleEnterApp} />
                <WelcomeModal isOpen={showWelcomeModal} onAccept={handleAcceptWelcome} />
                <LoginModal 
                    isOpen={showLoginModal} 
                    onClose={() => setShowLoginModal(false)} 
                    onLogin={handleLogin} 
                    onGuestLogin={handleGuestLogin}
                />
            </>
        )
    }

    return (
        <VentureProvider value={contextValue}>
            <div className="flex h-screen bg-background-primary text-primary font-sans">
                <SideNav currentPage={currentPage} onNavigate={setCurrentPage} />
                <div className="flex-1 flex flex-col overflow-hidden">
                    {isExpired && (
                        <div className="bg-danger-color text-black text-center text-sm font-semibold p-2">
                            This version of VentureForge Ω is obsolete. Please upgrade to the successor application.
                        </div>
                    )}
                    <Header isLoggedIn={isLoggedIn} onLoginClick={() => setShowLoginModal(true)} onLogoutClick={handleLogout} />
                    <div className="flex-1 overflow-y-auto">
                        {renderPage()}
                    </div>
                </div>
                {/* FIX: Passed `removeNotification` function to the `onRemove` prop instead of an undefined variable. */}
                <NotificationCenter notifications={notifications} onRemove={removeNotification} />
                <OnboardingQuestionnaireModal isOpen={showOnboardingModal} onSubmit={handleOnboardingSubmit} />
                <FirstClaimModal isOpen={showFirstClaimModal} onClose={() => setShowFirstClaimModal(false)} />
                <GuidedTour isOpen={showTutorial} onClose={() => setShowTutorial(false)} />
            </div>
        </VentureProvider>
    );
};

export default App;