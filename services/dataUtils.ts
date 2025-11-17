import { Venture, VortexPillar, MarketTiming, RegulatoryCompliance, AdversarialResilience, StakeholderImpact, OpsToolkit, VentureRarity } from '../types';

// A generic sanitizer for string fields. It handles null, undefined, objects, and other primitives.
const sanitizeString = (value: unknown): string => {
  if (typeof value === 'string') return value;
  if (value === null || value === undefined) return '';
  // If the LLM returns an object like { "value": "some string" }, try to extract it.
  if (typeof value === 'object' && value !== null) {
    if ('value' in value && typeof (value as any).value === 'string') return (value as any).value;
    if ('text' in value && typeof (value as any).text === 'string') return (value as any).text;
    console.warn("Sanitizing object to string:", value);
    try {
      return JSON.stringify(value);
    } catch {
      return '[Unserializable Object]';
    }
  }
  return String(value);
};

// A generic sanitizer for number fields.
const sanitizeNumber = (value: unknown): number => {
  if (typeof value === 'number' && !isNaN(value)) return value;
  const num = Number(value);
  if (isNaN(num)) {
    console.warn("Sanitizing non-number to 0:", value);
    return 0;
  }
  return num;
};

// A generic sanitizer for string array fields.
const sanitizeStringArray = (value: unknown): string[] => {
  if (!Array.isArray(value)) return [];
  return value.map(sanitizeString).filter(s => s.length > 0);
};

// This function takes the raw parsed JSON and returns a "safe" Venture object.
// It defensively checks for the existence of nested properties before accessing them.
export function sanitizeVentureData(rawVenture: any): Omit<Venture, 'id' | 'marketTiming' | 'isClaimed' | 'lastActive' | 'rarity'> {
  const safeVenture: Omit<Venture, 'id' | 'marketTiming' | 'isClaimed' | 'lastActive' | 'rarity'> = {
    ventureName: sanitizeString(rawVenture?.ventureName),
    tagline: sanitizeString(rawVenture?.tagline),
    ventureDescription: sanitizeString(rawVenture?.ventureDescription),
    categories: sanitizeStringArray(rawVenture?.categories),
    targetMarket: sanitizeString(rawVenture?.targetMarket),
    businessModel: sanitizeString(rawVenture?.businessModel),
    geneticLineage: sanitizeString(rawVenture?.geneticLineage),
    xFactor: rawVenture?.xFactor ? sanitizeString(rawVenture.xFactor) : undefined,
    quickStartGuide: {
      keyChallenge: sanitizeString(rawVenture?.quickStartGuide?.keyChallenge),
      strategicAdvantage: sanitizeString(rawVenture?.quickStartGuide?.strategicAdvantage),
    },
    founderVetting: {
      founderFitScoreFFS: sanitizeNumber(rawVenture?.founderVetting?.founderFitScoreFFS),
      passFailStatus: sanitizeString(rawVenture?.founderVetting?.passFailStatus),
      L0VettingSummary: sanitizeString(rawVenture?.founderVetting?.L0VettingSummary),
      commitmentScore: sanitizeNumber(rawVenture?.founderVetting?.commitmentScore),
      epistemicDissonance: rawVenture?.founderVetting?.epistemicDissonance ? sanitizeString(rawVenture.founderVetting.epistemicDissonance) : null,
    },
    financialProjection: {
      humanRoleReplaced: sanitizeString(rawVenture?.financialProjection?.humanRoleReplaced),
      humanLaborCostPerHr: sanitizeNumber(rawVenture?.financialProjection?.humanLaborCostPerHr),
      humanHoursReplacedPerUnit: sanitizeNumber(rawVenture?.financialProjection?.humanHoursReplacedPerUnit),
      x3PricingPower: sanitizeNumber(rawVenture?.financialProjection?.x3PricingPower),
      unitDescription: sanitizeString(rawVenture?.financialProjection?.unitDescription),
      targetMonthlyUnits: sanitizeNumber(rawVenture?.financialProjection?.targetMonthlyUnits),
      targetAnnualRevenue: sanitizeNumber(rawVenture?.financialProjection?.targetAnnualRevenue),
      targetFounderIncomeY1: sanitizeNumber(rawVenture?.financialProjection?.targetFounderIncomeY1),
      monthlyBurn: sanitizeNumber(rawVenture?.financialProjection?.monthlyBurn),
      metabolicTax: sanitizeNumber(rawVenture?.financialProjection?.metabolicTax),
    },
    automationPlan: {
      automationPercent: sanitizeNumber(rawVenture?.automationPlan?.automationPercent),
      humanLaborHoursPerDay: sanitizeNumber(rawVenture?.automationPlan?.humanLaborHoursPerDay),
      founderTaskSummary: sanitizeString(rawVenture?.automationPlan?.founderTaskSummary),
    },
    vortexPillars: (Array.isArray(rawVenture?.vortexPillars) ? rawVenture.vortexPillars : []).map((p: any): VortexPillar => ({
      pillarID: sanitizeString(p?.pillarID),
      name: sanitizeString(p?.name),
      antithesis: sanitizeString(p?.antithesis),
      synthesis_mandate: sanitizeString(p?.synthesis_mandate),
      rejection_logic: sanitizeString(p?.rejection_logic),
    })),
    chaosAnalysis: {
      lyapunovExponent: sanitizeNumber(rawVenture?.chaosAnalysis?.lyapunovExponent),
      basinResilienceScore: sanitizeNumber(rawVenture?.chaosAnalysis?.basinResilienceScore),
      psychologicalBurdenScore: sanitizeNumber(rawVenture?.chaosAnalysis?.psychologicalBurdenScore),
      founderLiabilityScore: sanitizeNumber(rawVenture?.chaosAnalysis?.founderLiabilityScore),
      compositeAntifragilityScore: sanitizeNumber(rawVenture?.chaosAnalysis?.compositeAntifragilityScore),
      bifurcationPoints: sanitizeStringArray(rawVenture?.chaosAnalysis?.bifurcationPoints),
      fls_justification: sanitizeString(rawVenture?.chaosAnalysis?.fls_justification),
    },
    psychologicalLeverage: {
      behavioralHook: sanitizeString(rawVenture?.psychologicalLeverage?.behavioralHook),
      optimalInvestmentFocus: sanitizeString(rawVenture?.psychologicalLeverage?.optimalInvestmentFocus),
      monetizationPattern: sanitizeString(rawVenture?.psychologicalLeverage?.monetizationPattern),
    },
    tacticalExecution: {
      mvlChecklist: sanitizeStringArray(rawVenture?.tacticalExecution?.mvlChecklist),
      firstFailurePrediction: sanitizeString(rawVenture?.tacticalExecution?.firstFailurePrediction),
      pivotStrategy: sanitizeString(rawVenture?.tacticalExecution?.pivotStrategy),
    },
    regulatoryCompliance: {
      relevantRegulations: (Array.isArray(rawVenture?.regulatoryCompliance?.relevantRegulations) ? rawVenture.regulatoryCompliance.relevantRegulations : []).map((r: any) => ({
        name: sanitizeString(r?.name),
        summary: sanitizeString(r?.summary),
      })),
      complianceChecklist: sanitizeStringArray(rawVenture?.regulatoryCompliance?.complianceChecklist),
    },
    adversarialResilience: {
      keyThreats: (Array.isArray(rawVenture?.adversarialResilience?.keyThreats) ? rawVenture.adversarialResilience.keyThreats : []).map((t: any) => ({
        name: sanitizeString(t?.name),
        mitigation: sanitizeString(t?.mitigation),
      })),
      resilienceSummary: sanitizeString(rawVenture?.adversarialResilience?.resilienceSummary),
    },
    stakeholderImpact: {
      stakeholders: (Array.isArray(rawVenture?.stakeholderImpact?.stakeholders) ? rawVenture.stakeholderImpact.stakeholders : []).map((s: any) => ({
        name: sanitizeString(s?.name),
        impactAnalysis: sanitizeString(s?.impactAnalysis),
      })),
      ethicalConsiderations: sanitizeString(rawVenture?.stakeholderImpact?.ethicalConsiderations),
    },
  };

  // Sovereign Clause Ledger (SCL): Invariant checks and audit logging.
  const scl_breaches: string[] = [];
  if (safeVenture.financialProjection.monthlyBurn > 149) {
    scl_breaches.push(`Constraint Breach: Monthly Burn ($${safeVenture.financialProjection.monthlyBurn.toLocaleString()}) exceeds founder maximum of $149.`);
    console.warn('SCL Audit Log: Monthly Burn Breach', { ventureName: safeVenture.ventureName, value: safeVenture.financialProjection.monthlyBurn });
  }
  if (safeVenture.automationPlan.humanLaborHoursPerDay > 3.5) {
    scl_breaches.push(`Constraint Breach: Founder Workload (${safeVenture.automationPlan.humanLaborHoursPerDay}h/day) exceeds founder maximum of 3.5h/day.`);
    console.warn('SCL Audit Log: Workload Breach', { ventureName: safeVenture.ventureName, value: safeVenture.automationPlan.humanLaborHoursPerDay });
  }
  if (safeVenture.chaosAnalysis.founderLiabilityScore < 95) {
    scl_breaches.push(`Constraint Breach: Liability Shield Score (${safeVenture.chaosAnalysis.founderLiabilityScore}) is below the required minimum of 95.`);
    console.warn('SCL Audit Log: Liability Score Breach', { ventureName: safeVenture.ventureName, value: safeVenture.chaosAnalysis.founderLiabilityScore });
  }
  if(scl_breaches.length > 0) {
    safeVenture.scl_breaches = scl_breaches;
  }

  return safeVenture;
}

export function sanitizeMarketTimingData(rawTiming: any): MarketTiming {
    return {
        marketTimingScore: sanitizeNumber(rawTiming?.marketTimingScore),
        timingRationale: sanitizeString(rawTiming?.timingRationale),
    };
}

export function sanitizeOpsToolkit(rawToolkit: any): OpsToolkit {
    return {
        trustPageContent: sanitizeString(rawToolkit?.trustPageContent),
        governanceKPIs: sanitizeStringArray(rawToolkit?.governanceKPIs),
        warningSignals: sanitizeStringArray(rawToolkit?.warningSignals),
    };
}

export const calculateVentureRarity = (venture: Venture): VentureRarity => {
    const { founderVetting, chaosAnalysis, marketTiming, financialProjection, xFactor, automationPlan } = venture;

    // "Perfect Storm" conditions for Legendary status
    const isLegendary = (
      founderVetting.founderFitScoreFFS > 95 &&
      chaosAnalysis.compositeAntifragilityScore >= 90 &&
      marketTiming.marketTimingScore >= 90 &&
      financialProjection.targetFounderIncomeY1 >= 150000 &&
      automationPlan.automationPercent >= 90 &&
      !!xFactor
    );

    if (isLegendary) return 'Legendary';

    // Weighted score for other rarities
    const score = 
        (founderVetting.founderFitScoreFFS * 0.3) +
        (chaosAnalysis.compositeAntifragilityScore * 0.3) +
        (marketTiming.marketTimingScore * 0.2) +
        (Math.min(100, (financialProjection.targetFounderIncomeY1 / 150000) * 100) * 0.2);

    if (score >= 90) return 'Epic';
    if (score >= 80) return 'Rare';
    if (score >= 70) return 'Uncommon';
    return 'Common';
};

/**
 * Simulates calculating a cryptographic hash (Message Authentication Record - MAR)
 * over the current state payload for auditability.
 * @param {Object} state - The data payload to sign.
 * @returns {string} Simulated SHA-256 hash.
 */
export const calculateMARHash = (state: object): string => {
    const dataString = JSON.stringify(state, Object.keys(state).sort()); // Deterministic stringify
    let hash = 0;
    if (dataString.length === 0) return "MAR-SHA256:00000000";
    for (let i = 0; i < dataString.length; i++) {
        const char = dataString.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash |= 0; // Convert to 32bit integer
    }
    return `MAR-SHA256:${Math.abs(hash).toString(16).padStart(8, '0')}`;
};