import type { Dispatch, SetStateAction } from 'react';

export interface FounderVetting {
  founderFitScoreFFS: number;
  passFailStatus: string;
  L0VettingSummary: string;
  commitmentScore?: number;
  epistemicDissonance?: string | null;
}

export interface FinancialProjection {
  humanRoleReplaced: string;
  humanLaborCostPerHr: number;
  humanHoursReplacedPerUnit: number;
  x3PricingPower: number;
  unitDescription: string;
  targetMonthlyUnits: number;
  targetAnnualRevenue: number;
  targetFounderIncomeY1: number;
  monthlyBurn: number;
  metabolicTax?: number;
}

export interface AutomationPlan {
  automationPercent: number;
  humanLaborHoursPerDay: number;
  founderTaskSummary: string;
}

export interface VortexPillar {
  pillarID: string;
  name: string;
  antithesis: string;
  synthesis_mandate: string;
  rejection_logic: string;
}

export interface ChaosAnalysis {
  lyapunovExponent: number;
  basinResilienceScore: number;
  psychologicalBurdenScore: number;
  founderLiabilityScore: number;
  compositeAntifragilityScore: number;
  bifurcationPoints: string[];
  fls_justification: string;
}

export interface PsychologicalLeverage {
  behavioralHook: string;
  optimalInvestmentFocus: string;
  monetizationPattern: string;
}

export interface TacticalExecution {
  mvlChecklist: string[];
  firstFailurePrediction: string;
  pivotStrategy: string;
}

export interface MarketTiming {
  marketTimingScore: number;
  timingRationale: string;
}

export interface OmegaPoints {
  forge: number;
  echo: number;
  glyph: number;
}

export interface FounderProfile {
  focusAreas: string[];
  riskTolerance: number;
  industryExperience: 'Beginner' | 'Intermediate' | 'Expert';
  skillSets: string[];
  onboardingAnswers?: { [key: string]: string | number };
  points: OmegaPoints;
}

export interface RegulatoryCompliance {
  relevantRegulations: { name: string; summary: string }[];
  complianceChecklist: string[];
}

export interface AdversarialResilience {
  keyThreats: { name: string; mitigation: string }[];
  resilienceSummary: string;
}

export interface StakeholderImpact {
  stakeholders: { name: string; impactAnalysis: string }[];
  ethicalConsiderations: string;
}

export interface OpsToolkit {
  trustPageContent: string;
  governanceKPIs: string[];
  warningSignals: string[];
}

export type VentureRarity = 'Common' | 'Uncommon' | 'Rare' | 'Epic' | 'Legendary';

export interface QuickStartGuide {
  keyChallenge: string;
  strategicAdvantage: string;
}

export interface Venture {
  id: string;
  ventureName: string;
  tagline: string;
  ventureDescription: string;
  targetMarket: string;
  businessModel: string;
  founderVetting: FounderVetting;
  financialProjection: FinancialProjection;
  automationPlan: AutomationPlan;
  vortexPillars: VortexPillar[];
  chaosAnalysis: ChaosAnalysis;
  psychologicalLeverage: PsychologicalLeverage;
  tacticalExecution: TacticalExecution;
  marketTiming: MarketTiming;
  geneticLineage: string;
  categories: string[];
  quickStartGuide: QuickStartGuide;
  
  // Rarity & Claiming System
  rarity: VentureRarity;
  isClaimed: boolean;
  lastActive: number; // Timestamp of the last user interaction
  xFactor?: string; // The unique insight that makes a venture Epic or Legendary

  // Governance & Ethics by Design
  regulatoryCompliance: RegulatoryCompliance;
  adversarialResilience: AdversarialResilience;
  stakeholderImpact: StakeholderImpact;

  // Sovereign Clause Ledger
  scl_breaches?: string[];

  // On-demand reports
  opsToolkit?: OpsToolkit;
}

export interface JournalEntry {
  id: string;
  date: number; // timestamp
  content: string;
  taggedVentureIds: string[];
}

export interface SovereignEvent {
  id: string;
  timestamp: string; // ISO string
  status: 'COHERENT' | 'MISALIGNED' | 'BREACH' | 'IDEAL' | 'COHERENT_STRUGGLE' | 'COHERENT_MODERATE';
  message: string;
  entropy: number;
  action: number;
  mar_hash: string;
  energy_kwh?: number;
  failed_axiom_key?: string;
}


export type Page = 'generator' | 'claimed_ventures' | 'settings' | 'knowledge' | 'arena' | 'launchpad' | 'logbook' | 'signals' | 'architecture' | 'command';
export type AppMode = 'guided' | 'expert';

export interface Notification {
  id: string;
  message: string;
  type: 'info' | 'success' | 'error';
}

export interface VentureContextType {
  founderProfile: FounderProfile;
  setFounderProfile: Dispatch<SetStateAction<FounderProfile>>;
  claimedVentures: Venture[];
  setClaimedVentures: Dispatch<SetStateAction<Venture[]>>;
  notifications: Notification[];
  addNotification: (message: string, type?: Notification['type']) => void;
  removeNotification: (id: string) => void;
  updateVentureActivity: (ventureId: string) => void;
  startTutorial: () => void;
  journalEntries: JournalEntry[];
  setJournalEntries: Dispatch<SetStateAction<JournalEntry[]>>;
  crucibleVenture: Venture | null;
  setCrucibleVenture: Dispatch<SetStateAction<Venture | null>>;
  appMode: AppMode;
  setAppMode: Dispatch<SetStateAction<AppMode>>;
  onClaimVenture: (venture: Venture) => void;
  awardPoints: (actionId: string) => void;
  sovereignEvents: SovereignEvent[];
  addSovereignEvent: (event: Omit<SovereignEvent, 'id' | 'mar_hash'>) => void;
}