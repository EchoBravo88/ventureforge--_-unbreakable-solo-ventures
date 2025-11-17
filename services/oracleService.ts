import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { MarketTiming, FounderProfile, Venture } from '../types';
import { sanitizeMarketTimingData } from './dataUtils';
import { getApiMode, getModelForMode } from './apiModeManager';
import { withLatencyMonitoring } from './latencyMonitor';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getMarketTiming = async (ventureName: string, targetMarket: string): Promise<MarketTiming> => {
    const prompt = `
    As the 'Market Timing Engine,' your sole function is to determine the temporal viability of a business concept.
    Analyze the current (real-time) market conditions for a venture named "${ventureName}" targeting "${targetMarket}".
    Use your search capabilities to find the most recent (last 6 months) leading indicators: patent filings, regulatory proposals, major competitor funding/failures, and spikes in academic or social media discussion related to this sector.
    Based on this data, generate a 'Market Timing Score' and a concise 'Timing Rationale'.
    A high score requires a clear, defensible tailwind. A low score indicates a saturated, declining, or premature market.
    Your entire response MUST be only a single, valid JSON object with the keys "marketTimingScore" (number) and "timingRationale" (string). Do not include markdown formatting or any other text.
    `;

    try {
        const apiMode = getApiMode();
        const model = getModelForMode(apiMode);
        const apiCall = (): Promise<GenerateContentResponse> => ai.models.generateContent({
            model: model,
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                tools: [{googleSearch: {}}],
            },
        });
        
        const response = await withLatencyMonitoring(apiCall, model);

        const jsonString = response.text;
        const rawTiming = JSON.parse(jsonString);
        return sanitizeMarketTimingData(rawTiming);
    } catch (error) {
        console.error("Error in Market Timing Engine:", error);
        return {
            marketTimingScore: 50,
            timingRationale: "Neutral market timing. No strong tailwinds or headwinds detected in the latest data."
        };
    }
};


export const getMarketSignals = async (focusAreas: string[]): Promise<string> => {
    const prompt = `
        **OBJECTIVE:** Act as a market intelligence analyst. Your task is to find 4-5 recent (last 3 months), significant, and actionable market signals related to the founder's focus areas.

        **FOUNDER FOCUS AREAS:** ${focusAreas.join(', ')}

        **INSTRUCTIONS:**
        1.  Use your search capabilities to find real-world events, news, and data points.
        2.  For each focus area, find at least one relevant signal.
        3.  Prioritize signals that could represent either a major opportunity or a significant threat.
        4.  Extract the key information for each signal. The source name should be credible (e.g., major news outlet, government agency, academic journal).

        **OUTPUT FORMAT:** Your entire response must be a single, valid JSON object. The root must be an array of 4-5 signal objects. Each object must contain the following keys: "title" (string), "summary" (string), "type" (string, e.g., 'Funding'), and "sourceName" (string).
    `;
    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                tools: [{googleSearch: {}}],
            },
        });
        return response.text;
    } catch (error) {
        console.error("Error fetching market signals:", error);
        throw new Error("Failed to fetch market signals from the Market Signals Engine.");
    }
};

export const analyzeSignalImplication = async (signal: { title: string; summary: string }, profile: FounderProfile, ventures: Venture[]): Promise<string> => {
    const ventureSummaries = ventures.length > 0
        ? 'Here are their currently saved ventures:\n' + ventures.map(v => `- ${v.ventureName}: ${v.tagline}`).join('\n')
        : "The founder has no saved ventures yet.";

    const prompt = `
        **CONTEXT:** You are a strategic advisor to a solo founder. A new market signal has been detected. Your job is to analyze its potential implication for this specific founder.

        **THE FOUNDER'S PROFILE:**
        - **Focus Areas:** ${profile.focusAreas.join(', ')}
        - **Risk Tolerance:** ${profile.riskTolerance}/100
        - **Skills:** ${profile.skillSets.join(', ')}
        - ${ventureSummaries}

        **THE MARKET SIGNAL:**
        - **Title:** ${signal.title}
        - **Summary:** ${signal.summary}

        **YOUR TASK:**
        Provide a concise, 1-2 paragraph analysis answering:
        1.  **What does this signal mean for the founder?** Is it a threat, an opportunity, or just noise?
        2.  **Is it actionable?** What is one concrete action the founder could take in response to this signal, given their profile and saved ventures?

        Be direct and insightful. Frame the analysis specifically for *this* founder.
    `;
    try {
        const apiMode = getApiMode();
        const model = getModelForMode(apiMode);
        const apiCall = (): Promise<GenerateContentResponse> => ai.models.generateContent({ model, contents: prompt });
        const response = await withLatencyMonitoring(apiCall, model);
        return response.text;
    } catch (error) {
        console.error("Error analyzing signal implication:", error);
        throw new Error("Failed to analyze signal implication.");
    }
};
