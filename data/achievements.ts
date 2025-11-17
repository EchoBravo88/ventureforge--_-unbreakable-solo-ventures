import { OmegaPoints, Venture } from '../types';

export interface Achievement {
    id: string;
    title: string;
    description: string;
    icon: string; // Lucide icon name
    threshold: (points: OmegaPoints, ventures: Venture[]) => boolean;
}

export const ACHIEVEMENTS: Achievement[] = [
    {
        id: 'first_forge',
        title: 'First Forge',
        description: 'Generate your first set of venture blueprints.',
        icon: 'Flame',
        threshold: (points) => points.forge >= 5,
    },
    {
        id: 'blueprint_collector',
        title: 'Blueprint Collector',
        description: 'Claim your first venture blueprint.',
        icon: 'Bookmark',
        threshold: (_, ventures) => ventures.length >= 1,
    },
    {
        id: 'chronicler',
        title: 'Chronicler',
        description: 'Write your first entry in the Founder\'s Logbook.',
        icon: 'Book',
        threshold: (points) => points.glyph >= 5,
    },
    {
        id: 'silver_tier',
        title: 'Silver Tier',
        description: 'Achieve a total of 101 points in any category.',
        icon: 'Award',
        threshold: (points) => (points.forge + points.echo + points.glyph) >= 101,
    },
];
