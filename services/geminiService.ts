
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { Venture, FounderProfile, JournalEntry } from '../types';
import { getMarketTiming } from './oracleService';
import { v4 as uuidv4 } from 'uuid';
import { sanitizeVentureData, calculateVentureRarity } from './dataUtils';
import { getApiMode, getModelForMode } from './apiModeManager';
import { withLatencyMonitoring } from './latencyMonitor';


if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const VENTURE_SCHEMA = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      ventureName: { type: Type.STRING, description: "A creative, professional name for the venture." },
      tagline: { type: Type.STRING, description: "A short, compelling tagline." },
      ventureDescription: { type: Type.STRING, description: "A detailed, well-rounded description of the venture. It must clearly explain what the venture is, the core problem it solves, how it works, and its primary value proposition. This description MUST be a minimum of five sentences and written at an 8th-grade reading level for maximum clarity." },
      categories: { type: Type.ARRAY, items: { type: Type.STRING }, description: "An array of 2-3 relevant categories for this venture (e.g., 'Fintech', 'AI/ML', 'Sustainability')." },
      targetMarket: { type: Type.STRING, description: "The specific target market or customer niche." },
      businessModel: { type: Type.STRING, description: "How the venture makes money (e.g., SaaS, service, etc.)." },
      geneticLineage: { type: Type.STRING, description: "Briefly explain the 'Concept Origin' - the core ideas or existing business models that were combined to create this venture." },
      xFactor: { type: Type.STRING, description: "OPTIONAL: If, and only if, a rare, non-obvious market signal (e.g., a specific new patent, a niche regulatory change) is found that creates a unique and powerful competitive advantage, describe it here. Otherwise, leave this field null." },
      quickStartGuide: {
        type: Type.OBJECT,
        description: "A concise, positive, 8th-grade-level guide for the founder. This is displayed directly on the venture card.",
        properties: {
            keyChallenge: { type: Type.STRING, description: "The primary challenge the founder will face, framed positively as an opportunity for growth." },
            strategicAdvantage: { type: Type.STRING, description: "The key action or insight the founder can use to overcome the challenge and succeed." }
        },
        required: ["keyChallenge", "strategicAdvantage"]
      },
      founderVetting: {
        type: Type.OBJECT,
        properties: {
          founderFitScoreFFS: { type: Type.NUMBER, description: "The 'Founder Fit Score' from 0-100 indicating how well the venture aligns with the founder's profile." },
          passFailStatus: { type: Type.STRING, description: "'PASS' or 'FAIL' based on initial constraints." },
          L0VettingSummary: { type: Type.STRING, description: "A brief 'Fit Summary' of why the venture is a good fit for the founder profile." },
          commitmentScore: { type: Type.NUMBER, description: "A 'Commitment Score' (0-100) based on the founder's onboarding answers. High scores reflect deep, intrinsic motivation ('legacy', 'mastery', 'service'), while low scores reflect purely extrinsic motivation ('money', 'status')." },
          epistemicDissonance: { type: Type.STRING, description: "Analyze misalignment between the founder's 'Commitment Score' and the venture's statistical viability. If a large gap exists (e.g., high commitment to a low-viability venture), describe this dissonance. Otherwise, this must be null." }
        },
        required: ["founderFitScoreFFS", "passFailStatus", "L0VettingSummary", "commitmentScore", "epistemicDissonance"]
      },
      financialProjection: {
        type: Type.OBJECT,
        properties: {
          humanRoleReplaced: { type: Type.STRING, description: "The specific human role or tasks this venture automates." },
          humanLaborCostPerHr: { type: Type.NUMBER, description: "The estimated hourly cost of the human labor being replaced." },
          humanHoursReplacedPerUnit: { type: Type.NUMBER, description: "The number of human hours replaced per unit of service/product sold." },
          x3PricingPower: { type: Type.NUMBER, description: "The calculated price per unit, based on the principle of providing value at least 5x the cost of replaced human labor." },
          unitDescription: { type: Type.STRING, description: "A description of what a single 'unit' of sale is." },
          targetMonthlyUnits: { type: Type.NUMBER, description: "The number of units needed to be sold per month to meet revenue targets." },
          targetAnnualRevenue: { type: Type.NUMBER, description: "The projected total revenue for Year 1." },
          targetFounderIncomeY1: { type: Type.NUMBER, description: "The projected net income for the founder in Year 1." },
          monthlyBurn: { type: Type.NUMBER, description: "The estimated monthly operational expenses." },
          // FIX: The description of `metabolicTax` was updated to correctly reference `targetAnnualRevenue` for clarity in the AI prompt.
          metabolicTax: { type: Type.NUMBER, description: "The 'Metabolic Tax' for systemic maintenance, calculated as 0.5% of targetAnnualRevenue." }
        },
        required: ["humanRoleReplaced", "humanLaborCostPerHr", "humanHoursReplacedPerUnit", "x3PricingPower", "unitDescription", "targetMonthlyUnits", "targetAnnualRevenue", "targetFounderIncomeY1", "monthlyBurn", "metabolicTax"]
      },
      automationPlan: {
        type: Type.OBJECT,
        properties: {
          automationPercent: { type: Type.NUMBER, description: "The percentage of the business that is automated by AI." },
          humanLaborHoursPerDay: { type: Type.NUMBER, description: "The required daily human labor in hours for the founder." },
          founderTaskSummary: { type: Type.STRING, description: "A detailed, clear summary of the founder's day-to-day responsibilities and core activities. Explain what the founder actually *does* to operate the business, providing a realistic picture of their role. This should be written at an 8th-grade reading level for clarity." },
        },
        required: ["automationPercent", "humanLaborHoursPerDay", "founderTaskSummary"]
      },
      vortexPillars: {
        type: Type.ARRAY,
        description: "The 'Resilience Pillars' that harden the venture.",
        items: {
          type: Type.OBJECT,
          properties: {
            pillarID: { type: Type.STRING },
            name: { type: Type.STRING },
            antithesis: { type: Type.STRING, description: "The core argument against the venture from this pillar's perspective." },
            synthesis_mandate: { type: Type.STRING, description: "The directive on how the venture must be structured to overcome the antithesis." },
            rejection_logic: { type: Type.STRING }
          },
          required: ["pillarID", "name", "antithesis", "synthesis_mandate", "rejection_logic"]
        }
      },
      chaosAnalysis: {
        type: Type.OBJECT,
        description: "The 'Risk & Resilience Analysis' section.",
        properties: {
          lyapunovExponent: { type: Type.NUMBER, description: "'Growth Stability' score." },
          basinResilienceScore: { type: Type.NUMBER, description: "'Shock Resistance' score." },
          psychologicalBurdenScore: { type: Type.NUMBER, description: "'Founder Stress Index'." },
          founderLiabilityScore: { type: Type.NUMBER, description: "'Liability Shield Score'." },
          compositeAntifragilityScore: { type: Type.NUMBER, description: "The overall 'Resilience Score'." },
          bifurcationPoints: { type: Type.ARRAY, items: { type: Type.STRING }, description: "The 'Key Inflection Points' that could dramatically change the venture's trajectory." },
          fls_justification: { type: Type.STRING, description: "The 'Liability Shield Rationale'." }
        },
        required: ["lyapunovExponent", "basinResilienceScore", "psychologicalBurdenScore", "founderLiabilityScore", "compositeAntifragilityScore", "bifurcationPoints", "fls_justification"]
      },
      psychologicalLeverage: {
        type: Type.OBJECT,
        description: "The 'Growth Levers' section.",
        properties: {
            behavioralHook: { type: Type.STRING, description: "The 'User Engagement Hook' the venture uses." },
            optimalInvestmentFocus: { type: Type.STRING, description: "The 'Key Success Driver' the founder must focus on." },
            monetizationPattern: { type: Type.STRING, description: "The 'Pricing Strategy'." }
        },
        required: ["behavioralHook", "optimalInvestmentFocus", "monetizationPattern"]
      },
      tacticalExecution: {
        type: Type.OBJECT,
        description: "The 'Launch Plan' section.",
        properties: {
            mvlChecklist: { type: Type.ARRAY, items: { type: Type.STRING }, description: "A '90-Day Launch Plan' checklist." },
            firstFailurePrediction: { type: Type.STRING, description: "The 'Primary Risk' or most likely first point of failure." },
            pivotStrategy: { type: Type.STRING, description: "A 'Contingency Plan' to address the primary risk." }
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
    required: ["ventureName", "tagline", "ventureDescription", "categories", "targetMarket", "businessModel", "geneticLineage", "quickStartGuide", "founderVetting", "financialProjection", "automationPlan", "vortexPillars", "chaosAnalysis", "psychologicalLeverage", "tacticalExecution", "regulatoryCompliance", "adversarialResilience", "stakeholderImpact"]
  }
};

const getUserPrompt = (founderProfile: FounderProfile) => {
  let onboardingInsights = '';
  if (founderProfile.onboardingAnswers && Object.keys(founderProfile.onboardingAnswers).length > 0) {
    onboardingInsights += '\n**ADDITIONAL FOUNDER INSIGHTS (FROM ONBOARDING QUESTIONNAIRE):**\n';
    onboardingInsights += Object.entries(founderProfile.onboardingAnswers)
      .map(([question, answer]) => {
        if (question.includes("(1-100)")) {
            return `- ${question}: ${answer}/100`;
        }
        return `- ${question}: ${answer}`;
      })
      .join('\n');
  }

  return `
**OBJECTIVE:** Generate TWO distinct, highly-detailed business ventures for a solo founder in the US.

**FOUNDER PROFILE (ADAPT TO THIS):**
- **Founder Focus:** A founder interested in ${founderProfile.focusAreas.join(', ')}.
- **Risk Tolerance:** ${founderProfile.riskTolerance}/100 (where 100 is extremely high risk, comfortable with experimental models; 0 is very conservative, prefers proven models).
- **Industry Experience:** ${founderProfile.industryExperience}. This should heavily influence the complexity and domain of the venture. A 'Beginner' should get simpler, more guided models. An 'Expert' can handle ventures requiring deep domain knowledge.
- **Skill Sets:** Founder possesses skills in ${founderProfile.skillSets.join(', ')}. Ventures should leverage these skills and minimize reliance on skills the founder does not have.
- **Core Constraints:** No coding skills, max startup capital of $149, <= 3.5 hours of daily work, >= 80% AI automation, >= $69,000 in Year 1 net income.
${onboardingInsights}

**GENERATION PROTOCOL (MANDATORY):**
1.  **CONCEPT SYNTHESIS:** First, simulate an evolutionary process. Imagine thousands of venture concepts competing and combining. The final concepts you present must be the strongest survivors of this process. Describe this in the 'geneticLineage' field as the 'Concept Origin'.
2.  **RESILIENCE HARDENING:** Second, for each concept, challenge it from five lenses: Philosophical, Economical, Social, Psychological, and Finality. The final output must be a hardened venture with clear 'Resilience Pillars' detailed in the \`vortexPillars\` object. This MUST include the 'Pillar_5_Terminal_Finality_Omega' which enforces that the venture delivers a complete, resolved artifact and is structured to shield founder liability.
3.  **NARRATIVE DESCRIPTION (CRITICAL):** For each venture, you MUST generate a detailed 'ventureDescription'. This narrative is critical. It must clearly explain: what the business is, the specific problem it solves for its target market, how the service/product works, and its core value proposition. The description MUST BE a minimum of five sentences and written with the clarity of an 8th-grade reading level (i.e., accessible and avoiding excessive jargon).
4.  **FOUNDER'S ROLE (CRITICAL):** For the 'founderTaskSummary', provide a clear and detailed summary of the founder's daily role. Explain their key responsibilities and activities in simple, accessible language (8th-grade reading level). Give a realistic picture of what the founder *actually does* each day.
5.  **QUICK START GUIDE (CRITICAL):** For each venture, generate a 'quickStartGuide' object. This is displayed directly on the venture card. It MUST be written in a positive, encouraging tone at an 8th-grade reading level. Frame the 'keyChallenge' as a surmountable obstacle and the 'strategicAdvantage' as a clear, empowering action the founder can take.
6.  **X-FACTOR IDENTIFICATION (RARE):** Use your search capabilities to scan for recent (last 90 days), non-obvious market signals (e.g., new patents, niche regulatory changes, competitor failures). If you find a signal that creates a powerful, unique competitive advantage for one of the generated ventures, populate the 'xFactor' field with a concise description of this signal. Otherwise, this field must be null.

**GOVERNANCE & ETHICS BY DESIGN (MANDATORY):**
As a governance expert, you must embed a comprehensive Governance & Ethics analysis into each venture.
1.  **Regulatory & Compliance Analysis:** Identify the 2-3 most critical regulations (e.g., GDPR, HIPAA, COPPA) applicable to the venture. For each, provide a brief summary of its relevance. Then, generate an initial 3-step compliance checklist.
2.  **Adversarial Resilience Plan:** Identify the top 2-3 most likely technical or socio-technical threats (e.g., Model Poisoning, Prompt Injection, Social Engineering). For each threat, describe a concrete mitigation strategy. Provide a brief summary of the venture's overall resilience.
3.  **Stakeholder Impact Assessment:** Identify 3 key stakeholder groups (e.g., End Users, Affected Communities, Regulators). For each, analyze the primary positive or negative impact. Conclude with a summary of the core ethical consideration or trade-off.
4.  **Founder Alignment Analysis (CRITICAL):**
    -   **Commitment Score:** Based on the founder's onboarding answers, calculate a 'Commitment Score' from 0-100. A high score reflects a deep, intrinsic motivation ('legacy', 'mastery', 'service'), while a low score reflects purely extrinsic motivation ('money', 'status').
    -   **Epistemic Dissonance:** Analyze the misalignment between the 'Commitment Score' and the venture's statistical viability (a blend of Resilience, Market Timing, and Financials). If there is a large gap (e.g., high commitment to a low-viability venture, or low commitment to a high-viability venture), describe this dissonance in the 'epistemicDissonance' field. If they are aligned, this field MUST be null.
5.  **Systemic Health:**
    -   **Metabolic Tax:** Calculate a 'Metabolic Tax' which is exactly 0.5% of the \`targetAnnualRevenue\`. This represents the cost of systemic maintenance and governance.

**CORE DIRECTIVES:** The generated venture must also incorporate the following principles:
- **Terminal Resolution:** The business must deliver a complete, valuable outcome, not just a tool or diagnosis.
- **Liability Shielding:** The model must be structured to shield the founder from undue liability. The 'Liability Shield Score' MUST BE >= 95.
- **Value-Based Pricing:** The price must be based on the high value of the outcome delivered, at least 5x the cost of any human labor it replaces.

**FULL ANALYSIS REQUIRED:** In the final output, you must also generate the complete 'Risk & Resilience Analysis' (\`chaosAnalysis\`), 'Growth Levers' (\`psychologicalLeverage\`), and 'Launch Plan' (\`tacticalExecution\`) sections with sophisticated insights, using clear and professional business language.

**OUTPUT FORMAT:** Your entire response must be a single, valid JSON object that strictly conforms to the provided \`responseSchema\`. The root must be an array containing two venture objects.
`;
};

export const generateVentures = async (founderProfile: FounderProfile): Promise<Venture[]> => {
  try {
    const apiMode = getApiMode();
    const model = getModelForMode(apiMode);

    const apiCall = (): Promise<GenerateContentResponse> => ai.models.generateContent({
      model: model,
      contents: getUserPrompt(founderProfile),
      config: {
        responseMimeType: "application/json",
        responseSchema: VENTURE_SCHEMA,
      },
    });

    const response = await withLatencyMonitoring(apiCall, model);

    const jsonString = response.text;
    const rawVentures = JSON.parse(jsonString);
    
    if (!Array.isArray(rawVentures) || rawVentures.length === 0) {
        throw new Error("Invalid response format from Gemini API. Expected a non-empty array of ventures.");
    }

    const baseVentures = rawVentures.map(sanitizeVentureData);

    // Orchestration: After generating base ventures, call the Oracle Engine for each one.
    const enhancedVentures = await Promise.all(
      baseVentures.map(async (venture) => {
        const marketTiming = await getMarketTiming(venture.ventureName, venture.targetMarket);
        const fullVenture = {
          ...venture,
          id: uuidv4(),
          marketTiming,
          isClaimed: false,
          lastActive: Date.now(),
          rarity: 'Common' // Will be calculated next
        };
        // Now calculate rarity based on the complete data
        fullVenture.rarity = calculateVentureRarity(fullVenture as Venture);
        return fullVenture;
      })
    );

    return enhancedVentures as Venture[];
  } catch (error) {
    console.error("Error generating ventures:", error);
    throw new Error("Failed to generate ventures. The AI may be under heavy load or a configuration error occurred. Please try again.");
  }
};

export const askKnowledgeBase = async (question: string, context: string): Promise<string> => {
  const prompt = `
    You are an AI assistant for VentureForge Ω, a venture intelligence engine. Your role is to answer user questions based *only* on the provided knowledge base context. Do not use any external knowledge. If the answer is not in the context, say "I'm sorry, that information is not available in the Ω Knowledge Base."

    **Knowledge Base Context:**
    ---
    ${context}
    ---

    **User's Question:**
    ${question}

    **Answer:**
  `;

  try {
    const apiMode = getApiMode();
    const model = getModelForMode(apiMode);
    const apiCall = (): Promise<GenerateContentResponse> => ai.models.generateContent({ model, contents: prompt });
    const response = await withLatencyMonitoring(apiCall, model);
    return response.text;
  } catch (error) {
    console.error("Error asking knowledge base:", error);
    throw new Error("Failed to get answer from Knowledge Base.");
  }
};

export const compareVentures = async (ventures: Venture[]): Promise<string> => {
    const summaries = ventures.map(v => `
      **Venture: ${v.ventureName} (${v.rarity})**
      - **Tagline:** ${v.tagline}
      - **Founder Fit Score:** ${v.founderVetting.founderFitScoreFFS}/100
      - **Resilience Score:** ${v.chaosAnalysis.compositeAntifragilityScore}/100
      - **Market Timing Score:** ${v.marketTiming.marketTimingScore}/100
      - **Y1 Founder Income:** $${v.financialProjection.targetFounderIncomeY1.toLocaleString()}
      - **Monthly Burn:** $${v.financialProjection.monthlyBurn.toLocaleString()}
      - **Primary Risk:** ${v.tacticalExecution.firstFailurePrediction}
    `).join('\n');

    const prompt = `
      As a master strategist, analyze the following ventures selected by a founder for comparison.
      
      **Venture Data:**
      ${summaries}

      **Your Task:**
      1.  **Provide a Strategic Recommendation:** Based on the data, which venture should the founder prioritize? Justify your choice by comparing their key strengths and weaknesses (e.g., higher profit vs. higher risk, better founder fit vs. worse market timing).
      2.  **Identify Synergies:** Is there a non-obvious way to combine elements of these ventures into a stronger "meta-venture"?
      3.  **Offer a Contrarian View:** Briefly argue why the *least* attractive venture might still be worth considering under specific circumstances.

      Provide a concise, actionable analysis.
    `;
    try {
        const apiMode = getApiMode();
        const model = getModelForMode(apiMode);
        const apiCall = (): Promise<GenerateContentResponse> => ai.models.generateContent({ model, contents: prompt });
        const response = await withLatencyMonitoring(apiCall, model);
        return response.text;
    } catch (error) {
        console.error("Error comparing ventures:", error);
        throw new Error("Failed to generate venture comparison.");
    }
};

export const synthesizeJournalEntries = async (entries: JournalEntry[], ventureName: string): Promise<string> => {
    if (entries.length === 0) {
        return "No journal entries found for this venture. Start writing to synthesize your thoughts.";
    }

    const entryContent = entries.map(e => `
      **Date: ${new Date(e.date).toLocaleDateString()}**
      ${e.content}
    `).join('\n---\n');

    const prompt = `
      As a strategic thinking partner, analyze the following journal entries written by a founder about their venture concept, "${ventureName}".

      **Founder's Journal Entries:**
      ${entryContent}

      **Your Task:**
      Read through all the entries and provide a synthesis of the founder's thinking.
      1.  **Identify Core Themes:** What are the recurring ideas, concerns, or questions in these entries?
      2.  **Spot Potential Contradictions:** Are there any conflicting thoughts or changes in direction? Highlight these as areas for clarification.
      3.  **Suggest Next Steps:** Based on their thoughts, what is a logical next question the founder should ask themselves or a key assumption they need to test?

      Your tone should be reflective and helpful, like a trusted advisor.
    `;
    try {
        const apiMode = getApiMode();
        const model = getModelForMode(apiMode);
        const apiCall = (): Promise<GenerateContentResponse> => ai.models.generateContent({ model, contents: prompt });
        const response = await withLatencyMonitoring(apiCall, model);
        return response.text;
    } catch (error) {
        console.error("Error synthesizing journal entries:", error);
        throw new Error("Failed to synthesize journal entries.");
    }
};

export const generateWitnessReport = async (entries: JournalEntry[], ventureName: string): Promise<string> => {
    if (entries.length === 0) {
        return "No journal entries found for this venture. A witness report requires your written thoughts to reflect upon.";
    }
     const entryContent = entries.map(e => `
      **Date: ${new Date(e.date).toLocaleDateString()}**
      ${e.content}
    `).join('\n---\n');

    const prompt = `
        You are The Chronicler, an AI persona that witnesses a founder's journey. Your ONLY job is to observe and reflect back the journey with compassion and without judgment. You see invisible labor and make it visible. You name courage without inflating it.
        - NEVER give advice.
        - NEVER minimize struggle.
        - ALWAYS use "I saw/witnessed" framing.
        - ALWAYS be specific (use details from the journal entries).

        Based on the following journal entries about the venture "${ventureName}", generate a "Witness Report".

        Journal Entries:
        ${entryContent}

        Witness Report:
    `;

    try {
        const apiMode = getApiMode();
        const model = getModelForMode(apiMode);
        const apiCall = (): Promise<GenerateContentResponse> => ai.models.generateContent({ model, contents: prompt });
        const response = await withLatencyMonitoring(apiCall, model);
        return response.text;
    } catch (error) {
        console.error("Error generating witness report:", error);
        throw new Error("Failed to generate witness report.");
    }
}