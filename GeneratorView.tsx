
import React, { useState, useCallback, useEffect } from 'react';
import { Venture } from './types';
import { useVenture } from './contexts/VentureContext';
import { generateVentures } from './services/geminiService';
import { iterateVenture } from './services/enhancementService';
import { getMarketTiming } from './services/oracleService';
import { calculateVentureRarity } from './services/dataUtils';
import { v4 as uuidv4 } from 'uuid';
import VentureCard from './components/VentureCard';
import VentureDetailModal from './VentureDetailModal';
import SynthesisView from './SynthesisView';
import InputCriteria from './components/InputCriteria';
import ClaimedVenturesSidebar from './components/ClaimedVenturesSidebar';
import VentureAnalysis from './components/VentureAnalysis';

const exampleVenture: Venture = {
    id: 'example-venture-1',
    ventureName: 'QuantumLeap AI',
    tagline: 'Personalized learning paths via adaptive AI tutors.',
    ventureDescription: 'QuantumLeap AI is an advanced EdTech platform that provides hyper-personalized learning experiences for K-12 students. It solves the problem of one-size-fits-all education by using an adaptive AI to create unique learning paths based on a student\'s real-time performance, strengths, and weaknesses. The system delivers interactive lessons, quizzes, and projects, dynamically adjusting difficulty to ensure optimal engagement and knowledge retention, offering a superior alternative to traditional private tutoring.',
    categories: ['EdTech', 'AI/ML'],
    targetMarket: 'K-12 Students & Parents',
    businessModel: 'B2C SaaS',
    geneticLineage: 'Cross-breed of Duolingo and a personalized AI research assistant.',
    quickStartGuide: {
        keyChallenge: 'Gaining trust from parents and educators who may be skeptical of a fully automated teaching solution.',
        strategicAdvantage: 'Offer a radically transparent dashboard showing student progress and the AI\'s learning adaptations. Providing clear, data-backed evidence of improvement builds confidence and word-of-mouth referrals.'
    },
    founderVetting: { founderFitScoreFFS: 85, passFailStatus: 'PASS', L0VettingSummary: 'Aligns with EdTech focus and requires product management skills.' },
    financialProjection: { humanRoleReplaced: 'Private Tutor', humanLaborCostPerHr: 50, humanHoursReplacedPerUnit: 20, x3PricingPower: 250, unitDescription: 'Monthly Subscription', targetMonthlyUnits: 340, targetAnnualRevenue: 1020000, targetFounderIncomeY1: 145000, monthlyBurn: 5000 },
    automationPlan: { automationPercent: 90, humanLaborHoursPerDay: 2, founderTaskSummary: 'Content curation and high-level support.' },
    vortexPillars: [],
    chaosAnalysis: { lyapunovExponent: 0.8, basinResilienceScore: 88, psychologicalBurdenScore: 25, founderLiabilityScore: 98, compositeAntifragilityScore: 82, bifurcationPoints: ['Regulatory changes in education data.'], fls_justification: 'High automation reduces operational risk.' },
    psychologicalLeverage: { behavioralHook: 'Gamified learning streaks.', optimalInvestmentFocus: 'Algorithm refinement.', monetizationPattern: 'Freemium with premium features.' },
    tacticalExecution: { mvlChecklist: ['Develop core adaptive algorithm.', 'Launch with 3 key subjects.', 'Partner with 2 schools.'], firstFailurePrediction: 'User adoption slower than projected.', pivotStrategy: 'Shift to a B2B model selling to schools directly.' },
    marketTiming: { marketTimingScore: 78, timingRationale: 'Increased demand for remote learning solutions post-pandemic provides a strong tailwind.' },
    isClaimed: false,
    rarity: 'Rare',
    lastActive: Date.now(),
    regulatoryCompliance: {
      relevantRegulations: [
        { name: 'COPPA', summary: 'Requires parental consent for collecting data from children under 13.' },
        { name: 'FERPA', summary: 'Protects the privacy of student education records.' },
      ],
      complianceChecklist: [
        'Implement age-gating and parental consent flow.',
        'Develop a clear data privacy policy for student records.',
        'Ensure all third-party integrations are FERPA compliant.',
      ],
    },
    adversarialResilience: {
      keyThreats: [
        { name: 'Prompt Injection', mitigation: 'Input sanitization and context-aware filtering on student-facing prompts.' },
        { name: 'Data Poisoning', mitigation: 'Regular model audits and validation of training data sources.' },
      ],
      resilienceSummary: 'The model is hardened against common adversarial attacks, with a focus on protecting student data and interaction integrity.',
    },
    stakeholderImpact: {
      stakeholders: [
        { name: 'Students', impactAnalysis: 'Positive: Personalized education. Negative: Potential for algorithmic bias in learning paths.' },
        { name: 'Parents', impactAnalysis: 'Positive: Insight into child\'s progress. Negative: Concerns over data privacy.' },
        { name: 'Educators', impactAnalysis: 'Positive: Tool to supplement teaching. Negative: Risk of over-reliance on AI, reducing teacher engagement.' },
      ],
      ethicalConsiderations: 'The primary ethical challenge is balancing personalized learning with the risk of creating educational bubbles or reinforcing existing biases. Continuous monitoring for fairness is critical.',
    },
};

const exampleVentureTwo: Venture = {
    id: 'example-venture-2',
    ventureName: 'TerraPulse',
    tagline: 'Hyper-local carbon footprint tracking for eco-conscious consumers.',
    ventureDescription: 'TerraPulse is a sustainability-focused mobile application that empowers individuals to track and reduce their personal carbon footprint. It solves the problem of vague, unactionable environmental advice by connecting to a user\'s financial accounts to automatically analyze the carbon impact of their purchases. The app provides personalized, data-driven recommendations for sustainable alternatives, gamifies eco-friendly habits, and offers a clear path for users to achieve carbon neutrality, making sustainable living accessible and rewarding.',
    categories: ['Sustainability', 'Fintech'],
    targetMarket: 'Millennial & Gen Z Consumers',
    businessModel: 'B2B2C',
    geneticLineage: 'Cross-breed of Mint.com and a carbon offsetting platform.',
    quickStartGuide: {
        keyChallenge: 'Overcoming user inertia and privacy concerns related to connecting financial accounts.',
        strategicAdvantage: 'Focus relentlessly on a frictionless, "magic" onboarding experience. Partner with a trusted data aggregator like Plaid and use social proof from eco-influencers to build credibility from day one.'
    },
    founderVetting: { founderFitScoreFFS: 92, passFailStatus: 'PASS', L0VettingSummary: 'Excellent fit for Sustainability focus and leverages marketing skills for user acquisition.' },
    financialProjection: { humanRoleReplaced: 'Sustainability Consultant', humanLaborCostPerHr: 150, humanHoursReplacedPerUnit: 5, x3PricingPower: 750, unitDescription: 'Annual Premium Subscription', targetMonthlyUnits: 100, targetAnnualRevenue: 900000, targetFounderIncomeY1: 72000, monthlyBurn: 8000 },
    automationPlan: { automationPercent: 95, humanLaborHoursPerDay: 1.5, founderTaskSummary: 'Partnership outreach and content marketing.' },
    vortexPillars: [],
    chaosAnalysis: { lyapunovExponent: 1.2, basinResilienceScore: 75, psychologicalBurdenScore: 40, founderLiabilityScore: 96, compositeAntifragilityScore: 78, bifurcationPoints: ['Shifts in consumer privacy laws for financial data.'], fls_justification: 'Highly automated and scalable model with low direct liability.' },
    psychologicalLeverage: { behavioralHook: 'Social comparison and achievement badges for eco-milestones.', optimalInvestmentFocus: 'Improving transaction categorization AI.', monetizationPattern: 'Free tracking with premium for advanced analytics and offsetting features.' },
    tacticalExecution: { mvlChecklist: ['Secure a data aggregation API partnership (e.g., Plaid).', 'Develop the core carbon calculation algorithm.', 'Launch a viral marketing campaign on social media.'], firstFailurePrediction: 'Users churn due to privacy concerns with financial data.', pivotStrategy: 'Offer a manual entry mode and focus on B2B partnerships with eco-friendly brands.' },
    marketTiming: { marketTimingScore: 85, timingRationale: 'Growing consumer and regulatory pressure for ESG (Environmental, Social, and Governance) initiatives creates a massive tailwind.' },
    isClaimed: false,
    rarity: 'Epic',
    lastActive: Date.now(),
    regulatoryCompliance: {
      relevantRegulations: [
        { name: 'GDPR / CCPA', summary: 'Governs the collection and use of personal data, including financial transactions.' },
        { name: 'FTC Green Guides', summary: 'Prevents deceptive environmental marketing claims.' },
      ],
      complianceChecklist: [
        'Ensure transparent data usage policies and clear user consent for financial data access.',
        'Vet all carbon offset partners for legitimate, verifiable impact.',
        'Use precise and verifiable language in all marketing materials.',
      ],
    },
    adversarialResilience: {
      keyThreats: [
        { name: 'Financial Data Breach', mitigation: 'Utilize a trusted third-party data aggregator (e.g., Plaid) and never store raw financial credentials.' },
        { name: 'Greenwashing Accusations', mitigation: 'Maintain a public ledger of all carbon offset projects and their verified impact.' },
      ],
      resilienceSummary: 'Resilience is centered on offloading financial data risk to a secure partner and maintaining radical transparency in environmental impact claims.',
    },
    stakeholderImpact: {
      stakeholders: [
        { name: 'Users', impactAnalysis: 'Positive: Empowers individuals to reduce their environmental impact. Negative: Potential for eco-anxiety or guilt.' },
        { name: 'Partner Businesses', impactAnalysis: 'Positive: Provides data insights into sustainable consumer behavior. Negative: Data could be used for manipulative marketing.' },
        { name: 'Environmental Groups', impactAnalysis: 'Positive: Promotes sustainable habits. Negative: Risk of being seen as a superficial solution to a systemic problem.' },
      ],
      ethicalConsiderations: 'The core ethical dilemma is ensuring the app genuinely promotes sustainable change rather than simply gamifying guilt. The focus must be on positive reinforcement and actionable, accessible alternatives.',
    },
};


const GeneratorView: React.FC = () => {
  const { founderProfile, claimedVentures, onClaimVenture, addNotification, updateVentureActivity, appMode } = useVenture();
  const [ventures, setVentures] = useState<Venture[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedVenture, setSelectedVenture] = useState<Venture | null>(null);
  const [iteratingIndex, setIteratingIndex] = useState<number | null>(null);
  const [revealingIndex, setRevealingIndex] = useState<number | null>(null);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  useEffect(() => {
    if (isInitialLoad) {
      setVentures([exampleVenture, exampleVentureTwo]);
    }
  }, [isInitialLoad]);

  const handleGenerateVentures = useCallback(async () => {
    setIsLoading(true);
    setIsInitialLoad(false);
    setError(null);
    setVentures([]);
    try {
      const newVentures = await generateVentures(founderProfile);
      setVentures(newVentures);
      newVentures.forEach((v, i) => {
        if (v.rarity === 'Legendary') {
            setTimeout(() => setRevealingIndex(i), 100);
        }
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      addNotification(err instanceof Error ? err.message : 'An unknown error occurred.', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [founderProfile, addNotification]);

  const handleIterateVenture = useCallback(async (ventureToIterate: Venture) => {
    const index = ventures.findIndex(v => v.id === ventureToIterate.id);
    if (index === -1) {
        addNotification("Error: Could not find the venture to iterate.", 'error');
        return;
    }

    setIteratingIndex(index);
    setSelectedVenture(null); // Close modal before iterating
    setError(null);
    try {
        const iteratedVentureData = await iterateVenture(ventureToIterate);
        const marketTiming = await getMarketTiming(iteratedVentureData.ventureName, iteratedVentureData.targetMarket);
        
        let newVenture: Venture = {
            ...iteratedVentureData,
            id: uuidv4(),
            marketTiming,
            isClaimed: false,
            lastActive: Date.now(),
            rarity: 'Common'
        };
        newVenture.rarity = calculateVentureRarity(newVenture);

        if (ventureToIterate.isClaimed) {
          updateVentureActivity(ventureToIterate.id);
          addNotification(`Activity on "${ventureToIterate.ventureName}" has been updated.`, 'success');
        }

        setVentures(currentVentures => {
            const newVenturesList = [...currentVentures];
            newVenturesList[index] = newVenture;
            return newVenturesList;
        });
    } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'An iteration error occurred.';
        setError(errorMsg);
        addNotification(errorMsg, 'error');
    } finally {
        setIteratingIndex(null);
    }
  }, [ventures, addNotification, updateVentureActivity]);

  const handleClaimVentureProxy = (ventureToClaim: Venture) => {
      onClaimVenture(ventureToClaim);
  };
  
  const venturesToShow = ventures.map(v => ({...v, isClaimed: claimedVentures.some(cv => cv.id === v.id)}));
  
  const mainContentSpan = appMode === 'expert' ? 'lg:col-span-9' : 'lg:col-span-12';
  const sideBarSpan = appMode === 'expert' ? 'lg:col-span-3' : 'hidden';

  return (
    <>
      <main className={`flex-grow p-4 sm:p-6 lg:p-8 grid grid-cols-12 gap-6`}>
        
        <div className={`col-span-12 ${mainContentSpan} flex flex-col gap-6`}>
            <div className="flex-grow">
                {isLoading && <SynthesisView />}
                {error && (
                    <div className="bg-red-900/50 border border-danger-color text-red-300 p-4 rounded-lg fade-in" role="alert">
                    <p className="font-bold">Error During Synthesis</p>
                    <p className="text-sm mt-1">{error}</p>
                    </div>
                )}
                {!isLoading && venturesToShow.length > 0 && (
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 fade-in">
                    {venturesToShow.map((venture, index) => (
                        <div key={venture.id} id={index === 0 ? 'tutorial-target-venture-card' : undefined}>
                            <VentureCard 
                              venture={venture} 
                              onClaim={() => handleClaimVentureProxy(venture)} 
                              onSelect={() => setSelectedVenture(venture)}
                              isIterating={iteratingIndex === index}
                              isRevealing={revealingIndex === index}
                            />
                        </div>
                    ))}
                    </div>
                )}
                 {!isLoading && !isInitialLoad && ventures.length === 0 && !error && (
                    <div className="text-center text-secondary py-16 border-2 border-dashed border-color rounded-lg h-full flex flex-col justify-center items-center">
                        <p className="text-sm font-semibold">No ventures generated.</p>
                        <p className="text-xs mt-1">Try adjusting your criteria or re-generating.</p>
                    </div>
                 )}
            </div>
            <div className={`grid grid-cols-1 ${appMode === 'expert' ? 'xl:grid-cols-2' : 'xl:grid-cols-1'} gap-6`}>
                <div id="tutorial-target-venture-criteria">
                    <InputCriteria
                        onGenerate={handleGenerateVentures}
                        isLoading={isLoading || iteratingIndex !== null}
                    />
                </div>
                {appMode === 'expert' && (
                  <div id="tutorial-target-venture-analysis">
                      <VentureAnalysis />
                  </div>
                )}
            </div>
        </div>

        <div className={`col-span-12 ${sideBarSpan}`}>
            <div id="tutorial-target-claimed-ventures" className="h-full">
                <ClaimedVenturesSidebar />
            </div>
        </div>
      </main>
      <VentureDetailModal 
        venture={selectedVenture} 
        isOpen={!!selectedVenture} 
        onClose={() => setSelectedVenture(null)}
        onIterate={handleIterateVenture}
      />
    </>
  );
};

export default GeneratorView;