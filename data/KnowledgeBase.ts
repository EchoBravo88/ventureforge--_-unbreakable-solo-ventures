
export interface KBArticle {
    id: string;
    category: 'Core Concepts' | 'AI & Protocols' | 'Financial Metrics' | 'Founder Strategy';
    title: string;
    content: string;
}

export const KNOWLEDGE_BASE_ARTICLES: KBArticle[] = [
    {
        id: 'rarity-claiming',
        category: 'Core Concepts',
        title: 'Venture Rarity & The Prime Blueprint',
        content: `
**What is Venture Rarity?**

Not all venture blueprints are created equal. VentureForge assigns one of five rarity tiers to every synthesized venture, signaling its potential and uniqueness.

- **Common:** A solid, viable concept with standard metrics.
- **Uncommon:** A stronger concept with at least one notable advantage.
- **Rare:** A high-potential venture with strong alignment across multiple metrics.
- **Epic:** An exceptional venture with top-tier metrics and a clear competitive edge.
- **Legendary:** A once-in-a-lifetime opportunity. This represents a "perfect storm"—a rare, synergistic alignment of exceptional founder fit, top-decile metrics, acute market timing, and a unique, AI-identified market signal (the "X-Factor"). These are exceedingly rare.

**Claiming a Prime Blueprint**

When you click "Claim Venture," you are not just saving a copy. You are claiming the **Prime Blueprint**—the original, highest-fidelity version of that unique venture architecture. This removes it from the synthesis pool, meaning no other founder can generate that exact blueprint.

**The 14-Day "Nurture-or-Release" Policy**

A claimed blueprint is reserved for you for **14 days**. This timer is designed to encourage decisive action on promising ideas. To prevent a venture from expiring, you must show meaningful engagement. The 14-day timer resets every time you perform one of the following "nurturing" activities:

- Generate any AI report (MVP, Simulation, etc.) in the detailed analysis view.
- Move the venture to your **Launchpad**.
- Tag the venture in a new **Logbook** entry.
- Include the venture in an **Arena** comparison.

If a venture remains inactive for 14 days, the Prime Blueprint is released back into the synthesis pool, making it available for other founders to potentially discover. You will receive an in-app notification when a venture is close to expiring.
        `
    },
    {
        id: 'resilience-score',
        category: 'Core Concepts',
        title: 'Understanding the Resilience Score',
        content: `
**What is the Resilience Score?**

The Resilience Score is a measure of a venture's potential to thrive in a chaotic market. It goes beyond simple robustness. A robust system withstands shocks and stays the same; a resilient system can adapt and potentially get stronger from them.

- **Fragile:** Breaks under stress (a wine glass).
- **Robust:** Withstands stress, unchanged (a brick).
- **Resilient:** Adapts and gains from stress and volatility (an ecosystem).

In VentureForge, the **Resilience Score** is a blend of several factors from the Risk & Resilience Analysis, including:
- **Shock Resistance:** The ability to withstand market shocks without catastrophic failure.
- **Low Founder Stress:** A business model that doesn't place undue stress on the solo founder.
- **High Liability Shielding:** The venture is structured to protect the founder from personal liability.

A venture with a high Resilience Score isn't just built to survive; it's designed to have the structural integrity to endure the inevitable chaos of the business world.
        `
    },
    {
        id: 'hardening-protocol',
        category: 'AI & Protocols',
        title: 'The Resilience Hardening Protocol',
        content: `
**What is the Resilience Hardening Protocol?**

This is a proprietary analysis engine within VentureForge designed to harden a business concept before it's presented to you. It functions like a simulated "murder board" or a team of rivals, stress-testing an idea from multiple, conflicting perspectives.

The protocol has five core **Resilience Pillars**:

1.  **Philosophical:** Challenges the venture's core purpose and ethical foundation.
2.  **Economical:** Stress-tests the business model against market downturns and competition.
3.  **Social:** Examines the venture's public perception and societal impact.
4.  **Psychological:** Analyzes the potential burden on the founder's mental and emotional health.
5.  **Finality:** Ensures the venture delivers a complete, valuable outcome, not just a service.

For each pillar, the AI defines an **antithesis** (the core argument against the venture) and then generates a **synthesis mandate** (a directive on how the venture must be structured to overcome that argument). The result is a venture that has been pre-hardened against its most likely points of failure.
        `
    },
    {
        id: 'founder-fit-score',
        category: 'Core Concepts',
        title: 'Decoding the Founder Fit Score',
        content: `
**What is the Founder Fit Score?**

The Founder Fit Score is a metric from 0-100 that estimates how well a generated venture aligns with your personal profile. It is one of the most important metrics for a solo founder, as strong alignment increases the probability of long-term success and personal satisfaction.

The score is calculated by considering multiple data points from your profile:

- **Focus Areas:** The venture should be within or adjacent to the industries you're passionate about.
- **Risk Tolerance:** The venture's inherent risk level should match your comfort with uncertainty.
- **Industry Experience:** The complexity of the venture is matched to your stated experience level.
- **Skill Sets:** The venture should maximize your existing skills and minimize reliance on skills you don't have.
- **Onboarding Simulation:** Your choices in the initial simulation provide deep, behaviorally-validated insights that heavily influence the score.

A high Founder Fit Score (ideally > 80) suggests a venture where you are more likely to be motivated, effective, and resilient against challenges.
        `
    },
    {
        id: 'market-timing-score',
        category: 'Core Concepts',
        title: 'Why Market Timing Matters',
        content: `
**What is the Market Timing Score?**

The Market Timing Score, generated by the Market Signals Engine, assesses if the "window of opportunity" for a venture is open right now. A great idea at the wrong time is a bad idea.

The Market Signals Engine analyzes several leading indicators from the last 6 months:

- **Regulatory Shifts:** Are new laws creating an opening or a barrier?
- **Technological Advances:** Has a new technology made this venture newly possible or much cheaper to build?
- **Competitor Landscape:** Have major competitors recently changed the market dynamics?
- **Social & Cultural Trends:** Is there a growing "pull" from the market for this type of solution?

The score is accompanied by a **Timing Rationale**, which is a concise explanation for *why* the timing is good, neutral, or bad. A strong rationale provides a powerful tailwind that can make launching and scaling a venture significantly easier.
        `
    },
    {
        id: 'financial-kpis',
        category: 'Financial Metrics',
        title: 'Key Financial Metrics Explained',
        content: `
**Understanding the Venture Card KPIs**

The Venture Card dashboard shows three critical financial metrics to help you quickly assess viability:

- **Founder Income (Y1):** This is the projected *net income* for you, the founder, in the first year of operation, after all expenses. It's a direct measure of the venture's ability to support you financially.

- **Founder Workload:** This is the estimated number of hours per day *you* need to work to keep the business running. It's a key indicator of lifestyle impact and is directly tied to the venture's Automation Score.

- **Monthly Burn:** This is the estimated total monthly cost to run the business (software, marketing, etc.). A low "monthly burn" indicates a "capital light" venture, which is less risky and easier to bootstrap.
        `
    }
];