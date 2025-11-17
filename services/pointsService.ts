import { OmegaPoints } from '../types';

const POINTS_STORAGE_KEY = 'ventureforge-omega-points';

export const getPoints = (): OmegaPoints => {
  try {
    const saved = localStorage.getItem(POINTS_STORAGE_KEY);
    return saved ? JSON.parse(saved) : { forge: 0, echo: 0, glyph: 0 };
  } catch {
    return { forge: 0, echo: 0, glyph: 0 };
  }
};

export const savePoints = (points: OmegaPoints) => {
  localStorage.setItem(POINTS_STORAGE_KEY, JSON.stringify(points));
};

// This is a simplified logic map based on the Doctrine. A real implementation would be more complex.
const ACTION_POINT_MAP: { [key: string]: { type: keyof OmegaPoints, amount: number } } = {
  'COMPLETE_MILESTONE': { type: 'forge', amount: 10 },
  'GENERATE_VENTURES': { type: 'forge', amount: 5 },
  'CLAIM_VENTURE': { type: 'forge', amount: 20 },
  'WRITE_LOGBOOK_ENTRY': { type: 'glyph', amount: 5 },
  'CUSTOMIZE_PROFILE': { type: 'glyph', amount: 15 },
  'SHARE_TO_SOCIAL': { type: 'echo', amount: 25 }, // Placeholder
};


export const awardPoints = (currentPoints: OmegaPoints, actionId: string): OmegaPoints => {
  const action = ACTION_POINT_MAP[actionId];
  if (!action) {
    console.warn(`Unknown actionId for points award: ${actionId}`);
    return currentPoints;
  }
  
  const newPoints = { ...currentPoints };
  newPoints[action.type] += action.amount;
  
  savePoints(newPoints);
  return newPoints;
};
