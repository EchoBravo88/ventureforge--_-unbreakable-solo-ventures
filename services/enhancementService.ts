import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { Venture, MarketTiming, OpsToolkit } from '../types';
import { sanitizeVentureData, sanitizeOpsToolkit } from './dataUtils';
import { getApiMode, getModelForMode } from './apiModeManager';
import { withLatencyMonitoring } from './latencyMonitor';


if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SINGLE_VENTURE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
      ventureName: { type: Type.STRING },
      tagline: { type: Type.STRING },
      ventureDescription: { type: Type.STRING },
      categories: { type: Type.ARRAY, items: { type: Type.STRING } },
      targetMarket: { type: Type.STRING },
      businessModel: { type: Type.STRING },
      geneticLineage: { type: Type.STRING },
      founderVetting: {
        type: Type.OBJECT,
        properties: {
          founderFitScoreFFS: { type: Type.NUMBER },
          passFailStatus: { type: Type.STRING },
          L0VettingSummary: { type: Type.STRING },
        },
        required: ["founderFitScoreFFS", "passFailStatus", "L0VettingSummary"]
      },
      financialProjection: {
        type: Type.OBJECT,
        properties: {
          humanRoleReplaced: { type: Type.STRING },
          humanLaborCostPerHr: { type: Type.NUMBER },
          humanHoursReplacedPerUnit: { type: Type.NUMBER },
          x3PricingPower: { type: Type.NUMBER },
          unitDescription: { type: Type.STRING },
          targetMonthlyUnits: { type: Type.NUMBER },
          targetAnnualRevenue: { type: Type.NUMBER },
          targetFounderIncomeY1: { type: Type.NUMBER },
          monthlyBurn: { type: Type.NUMBER },
        },
        required: ["humanRoleReplaced", "humanLaborCostPerHr", "humanHoursReplacedPerUnit", "x3PricingPower", "unitDescription", "targetMonthlyUnits", "targetAnnualRevenue", "targetFounderIncomeY1", "monthlyBurn"]
      },
      automationPlan: {
        type: Type.OBJECT,
        properties: {
          automationPercent: { type: Type.NUMBER },
          humanLaborHoursPerDay: { type: Type.NUMBER },
          founderTaskSummary: { type: Type.STRING },
        },
        required: ["automationPercent", "humanLaborHoursPerDay", "founderTaskSummary"]
      },
      vortexPillars: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            pillarID: { type: Type.STRING },
            name: { type: Type.STRING },
            antithesis: { type: Type.STRING },
            synthesis_mandate: { type: Type.STRING },
            rejection_logic: { type: Type.STRING }
          },
          required: ["pillarID", "name", "antithesis", "synthesis_mandate", "rejection_logic"]
        }
      },
      chaosAnalysis: {
        type: Type.OBJECT,
        properties: {
          lyapunovExponent: { type: Type.NUMBER },
          basinResilienceScore: { type: Type.NUMBER },
          psychologicalBurdenScore: { type: Type.NUMBER },
          founderLiabilityScore: { type: Type.NUMBER },
          compositeAntifragilityScore: { type: Type.NUMBER },
          bifurcationPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
          fls_justification: { type: Type.STRING }
        },
        required: ["lyapunovExponent", "basinResilienceScore", "psychologicalBurdenScore", "founderLiabilityScore", "compositeAntifragilityScore", "bifurcationPoints", "fls_justification"]
      },
      psychologicalLeverage: {
        type: Type.OBJECT,
        properties: {
            behavioralHook: { type: Type.STRING },
            optimalInvestmentFocus: { type: Type.STRING },
            monetizationPattern: { type: Type.STRING }
        },
        required: ["behavioralHook", "optimalInvestmentFocus", "monetizationPattern"]
      },
      tacticalExecution: {
        type: Type.OBJECT,
        properties: {
            mvlChecklist: { type: Type.ARRAY, items: { type: Type.STRING } },
            firstFailurePrediction: { type: Type.STRING },
            pivotStrategy: { type: Type.STRING }
        },
        required: ["mvlChecklist", "firstFailurePrediction", "pivotStrategy"]
      },
      regulatoryCompliance: {
        type: Type.OBJECT,
        properties: {
          relevantRegulations: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { name: {type: Type.STRING}, summary: {type: Type.STRING}}}},
          complianceChecklist: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["relevantRegulations", "complianceChecklist"]
      },
      adversarialResilience: {
        type: Type.OBJECT,
        properties: {
            keyThreats: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { name: {type: Type.STRING}, mitigation: {type: Type.STRING}}}},
            resilienceSummary: { type: Type.STRING }
        },
        required: ["keyThreats", "resilienceSummary"]
      },
      stakeholderImpact: {
        type: Type.OBJECT,
        properties: {
            stakeholders: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { name: {type: Type.STRING}, impactAnalysis: {type: Type.STRING}}}},
            ethicalConsiderations: { type: Type.STRING }
        },
        required: ["stakeholders", "ethicalConsiderations"]
      },
  },
  required: ["ventureName", "tagline", "ventureDescription", "categories", "targetMarket", "businessModel", "geneticLineage", "founderVetting", "financialProjection", "automationPlan", "vortexPillars", "chaosAnalysis", "psychologicalLeverage", "tacticalExecution", "regulatoryCompliance", "adversarialResilience", "stakeholderImpact"]
};

// FIX: The return type was incorrect. It should match the return type of sanitizeVentureData,
// which omits properties that are added after iteration (like id, rarity, etc.).
export const iterateVenture = async (baseVenture: Venture): Promise<Omit<Venture, 'id' | 'marketTiming' | 'isClaimed' | 'lastActive' | 'rarity'>> => {
  const prompt = `
    **OBJECTIVE:** Iterate on an existing venture concept. Take the provided base venture and generate a single, refined, or slightly pivoted version. It should retain the core DNA but improve upon a specific weakness or explore a new market niche.
    
    **BASE VENTURE DATA (DO NOT RECREATE, REFINE FROM THIS):**
    - Name: ${baseVenture.ventureName}
    - Tagline: ${baseVenture.tagline}
    - Business Model: ${baseVenture.businessModel}
    - Target Market: ${baseVenture.targetMarket}
    - Core Weakness (from First Failure Prediction): ${baseVenture.tacticalExecution.firstFailurePrediction}

    **ITERATION MANDATE:**
    1.  Address the 'Core Weakness' directly in the new version.
    2.  Maintain the same founder constraints (solo-founder, low capital, high automation).
    3.  Generate a completely new and updated analysis for all sections (founderVetting, financialProjection, automationPlan, vortexPillars, chaosAnalysis, psychologicalLeverage, tacticalExecution, and all Governance sections).
    4.  The 'geneticLineage' should now reflect this iteration, e.g., "Lineage of [Original Lineage] pivoted to address market feedback."

    **OUTPUT FORMAT:** Your entire response must be a single, valid JSON object that strictly conforms to the provided \`responseSchema\`.
  `;
  const apiMode = getApiMode();
  const model = getModelForMode(apiMode);
  const apiCall = (): Promise<GenerateContentResponse> => ai.models.generateContent({ 
      model, 
      contents: prompt,
      config: {
          responseMimeType: "application/json",
          responseSchema: SINGLE_VENTURE_SCHEMA,
      }
  });
  const response = await withLatencyMonitoring(apiCall, model);

  const jsonString = response.text;
  const rawVenture = JSON.parse(jsonString);
  return sanitizeVentureData(rawVenture);
};


export const runMarketSimulation = async (venture: Venture): Promise<string> => {
  const prompt = `
    Run an 18-month agent-based market simulation for the venture "${venture.ventureName}".
    The simulation environment includes:
    - 1000 'Customer Agents' who are initially skeptical but can be won over by value.
    - Two 'Competitor Agents': one well-funded incumbent and one scrappy startup that will try to copy the model.
    Based on the venture's business model ("${venture.businessModel}") and target market ("${venture.targetMarket}"), narrate a plausible 'Survivability Report'. 
    Detail the venture's likely first major challenge, its key turning point, and its final status after 18 months (e.g., dominant, surviving, acquired, or failed).
  `;
  const apiMode = getApiMode();
  const model = getModelForMode(apiMode);
  const apiCall = (): Promise<GenerateContentResponse> => ai.models.generateContent({ model, contents: prompt });
  const response = await withLatencyMonitoring(apiCall, model);
  return response.text;
};

export const getTodaysMandate = async (venture: Venture, marketTiming: MarketTiming): Promise<string> => {
  const prompt = `
    As the 'Chronos Protocol,' your task is to provide a single, non-negotiable daily mandate for the founder of "${venture.ventureName}".
    The founder has a maximum of 3.5 hours today.
    The venture's 90-day plan is: ${venture.tacticalExecution.mvlChecklist.join(', ')}.
    // FIX: Changed 'temporalThesis' to 'timingRationale' to match the MarketTiming type.
    The current real-time market thesis is: "${marketTiming.timingRationale}".
    Based on the intersection of the plan and the real-time thesis, what is the single most critical, highest-leverage action the founder must take *today* to maximize momentum?
    Output only the directive.
  `;
  const apiMode = getApiMode();
  const model = getModelForMode(apiMode);
  const apiCall = (): Promise<GenerateContentResponse> => ai.models.generateContent({ model, contents: prompt });
  const response = await withLatencyMonitoring(apiCall, model);
  return response.text;
};

export const synthesizePortfolio = async (savedVentures: Venture[]): Promise<string> => {
  if (savedVentures.length < 2) {
    return "Portfolio synthesis requires at least two saved ventures.";
  }
  const ventureSummaries = savedVentures.map(v => `Venture: ${v.ventureName}, Model: ${v.businessModel}, Market: ${v.targetMarket}`).join('\n');
  const prompt = `
    Analyze these saved ventures for emergent synergies:
    ${ventureSummaries}
    Identify non-obvious connections (e.g., shared customer base, complementary data loops, sequential market entry).
    Propose a unified 'Portfolio Thesis' or a single 'Meta-Venture' that combines their strengths into something more valuable than the sum of its parts.
  `;
  const apiMode = getApiMode();
  const model = getModelForMode(apiMode);
  const apiCall = (): Promise<GenerateContentResponse> => ai.models.generateContent({ model, contents: prompt });
  const response = await withLatencyMonitoring(apiCall, model);
  return response.text;
};

export const generateMvp = async (venture: Venture): Promise<string> => {
  const prompt = `
    Generate a complete, single-file HTML document for a minimum viable product (MVP) landing page for the venture "${venture.ventureName}".
    The page should be visually clean, professional, and dark-themed, using Tailwind CSS for styling.
    It must include:
    1. A compelling headline based on the tagline: "${venture.tagline}".
    2. A brief paragraph explaining the core value proposition for the "${venture.targetMarket}".
    3. A clear call-to-action (e.g., a sign-up button for a waitlist).
    The entire output must be only the HTML code, starting with <!DOCTYPE html> and ending with </html>.
  `;
  const apiMode = getApiMode();
  const model = getModelForMode(apiMode);
  const apiCall = (): Promise<GenerateContentResponse> => ai.models.generateContent({ model, contents: prompt });
  const response = await withLatencyMonitoring(apiCall, model);
  return response.text;
};

const OPS_TOOLKIT_SCHEMA = {
    type: Type.OBJECT,
    properties: {
        trustPageContent: { type: Type.STRING, description: "A markdown template for a public-facing 'Trust & Transparency' page." },
        governanceKPIs: { type: Type.ARRAY, items: { type: Type.STRING }, description: "A list of 3-5 key governance KPIs to monitor for ethical drift." },
        warningSignals: { type: Type.ARRAY, items: { type: Type.STRING }, description: "A list of 3-5 early warning signals that would trigger a governance review." }
    },
    required: ["trustPageContent", "governanceKPIs", "warningSignals"]
};

export const generateOpsToolkit = async (venture: Venture): Promise<OpsToolkit> => {
    const prompt = `
        Acting as a senior AI governance expert, generate an operational toolkit for the venture "${venture.ventureName}". The venture's business model is "${venture.businessModel}" and it targets "${venture.targetMarket}".

        The toolkit must contain three components:
        1.  **Trust & Transparency Page:** A concise, public-facing statement (in markdown) that explains the venture's commitment to ethical AI, data privacy, and stakeholder accountability.
        2.  **Governance KPIs:** A list of 3-5 specific, measurable Key Performance Indicators to track the venture's ethical health (e.g., "Model fairness score for key demographics," "Rate of successful user data deletion requests").
        3.  **Early Warning Signals:** A list of 3-5 concrete events or metrics that should trigger an immediate governance review (e.g., "A 15% spike in user complaints related to bias," "Detection of a new adversarial attack vector").

        Your entire response must be a single, valid JSON object that strictly conforms to the provided schema.
    `;
    const apiMode = getApiMode();
    const model = getModelForMode(apiMode);
    const apiCall = (): Promise<GenerateContentResponse> => ai.models.generateContent({ 
        model, 
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: OPS_TOOLKIT_SCHEMA,
        }
    });
    const response = await withLatencyMonitoring(apiCall, model);

    const jsonString = response.text;
    const rawToolkit = JSON.parse(jsonString);
    return sanitizeOpsToolkit(rawToolkit);
};
