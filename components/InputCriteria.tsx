
import React, { useCallback } from 'react';
import { FounderProfile } from '../types';
import { useVenture } from '../contexts/VentureContext';
import { Zap, SlidersHorizontal, Info } from 'lucide-react';

interface InputCriteriaProps {
  onGenerate?: () => void;
  isLoading?: boolean;
}

const FOCUS_AREAS = ['Fintech', 'AI/ML', 'HealthTech', 'EdTech', 'Sustainability'];
const FOCUS_AREA_DESCRIPTIONS: { [key: string]: string } = {
  'Fintech': 'Financial Technology. Ventures related to banking, payments, investing, and insurance.',
  'AI/ML': 'Artificial Intelligence & Machine Learning. Businesses that use smart algorithms to learn from data, make predictions, or automate complex tasks.',
  'HealthTech': 'Health Technology. Innovations in healthcare, from patient care and diagnostics to wellness and medical devices.',
  'EdTech': 'Education Technology. Tools and platforms designed to improve learning, teaching, and access to education.',
  'Sustainability': 'Eco-Friendly Ventures. Businesses focused on environmental impact, renewable energy, and sustainable resource management.',
};

const SKILL_SETS = [
    'Marketing', 'Sales', 'Design', 'Operations', 'Finance', 'Product Management',
    'Copywriting', 'Content Creation', 'SEO/SEM', 'Community Management', 'Data Analysis',
    'No-Code Development', 'UI/UX Research', 'Public Relations (PR)', 'Fundraising', 'Legal & Compliance'
];
const EXPERIENCE_LEVELS: Array<FounderProfile['industryExperience']> = ['Beginner', 'Intermediate', 'Expert'];

const InputCriteria: React.FC<InputCriteriaProps> = React.memo(({ onGenerate, isLoading }) => {
  const { founderProfile, setFounderProfile } = useVenture();

  const handleFocusAreaChange = useCallback((area: string) => {
    setFounderProfile(prev => ({
      ...prev,
      focusAreas: prev.focusAreas.includes(area)
        ? prev.focusAreas.filter(a => a !== area)
        : [...prev.focusAreas, area]
    }));
  }, [setFounderProfile]);

  const handleSkillSetChange = useCallback((skill: string) => {
    setFounderProfile(prev => ({
      ...prev,
      skillSets: prev.skillSets.includes(skill)
        ? prev.skillSets.filter(s => s !== skill)
        : [...prev.skillSets, skill]
    }));
  }, [setFounderProfile]);
  
  const handleRangeChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setFounderProfile(prev => ({...prev, riskTolerance: parseInt(e.target.value)}));
  }, [setFounderProfile]);
  
  const handleExperienceChange = useCallback((level: FounderProfile['industryExperience']) => {
    setFounderProfile(prev => ({ ...prev, industryExperience: level }));
  }, [setFounderProfile]);

  return (
    <div className="card-bg border border-color rounded-lg p-6 h-full">
      <h3 className="text-lg font-bold mb-4 flex items-center">
        <SlidersHorizontal size={18} className="mr-2 text-secondary"/>
        Venture Criteria
      </h3>
      
      <div className="space-y-6">
        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-sm font-medium text-secondary">Risk Tolerance</label>
            <span className="text-sm font-bold text-primary">{founderProfile.riskTolerance}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={founderProfile.riskTolerance}
            onChange={handleRangeChange}
          />
        </div>
        
        <div id="tutorial-target-focus-areas-explainer">
          <label className="text-sm font-medium text-secondary mb-3 block">Focus Areas</label>
          <div className="space-y-3">
            {FOCUS_AREAS.map(area => (
              <div key={area} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <label htmlFor={`switch-${area}`} className="text-sm text-primary cursor-pointer">{area}</label>
                  <div className="tooltip">
                    <Info size={14} className="text-secondary cursor-help"/>
                    <span className="tooltip-text">{FOCUS_AREA_DESCRIPTIONS[area]}</span>
                  </div>
                </div>
                <label className="switch">
                  <input
                    type="checkbox"
                    id={`switch-${area}`}
                    checked={founderProfile.focusAreas.includes(area)}
                    onChange={() => handleFocusAreaChange(area)}
                  />
                  <span className="slider"></span>
                </label>
              </div>
            ))}
          </div>
        </div>

        <div>
          <label className="text-sm font-medium text-secondary mb-3 block">Industry Experience</label>
          <div className="grid grid-cols-3 gap-2 rounded-lg bg-background-primary p-1 border border-color">
            {EXPERIENCE_LEVELS.map((level) => (
              <button
                key={level}
                onClick={() => handleExperienceChange(level)}
                className={`px-3 py-2 text-sm font-semibold rounded-md transition-colors ${
                  founderProfile.industryExperience === level
                    ? 'bg-accent-secondary text-black'
                    : 'text-secondary hover:bg-white/5'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-sm font-medium text-secondary mb-3 block">Skill Sets</label>
          <div className="flex flex-wrap gap-2">
            {SKILL_SETS.map(skill => (
              <button
                key={skill}
                onClick={() => handleSkillSetChange(skill)}
                className={`px-3 py-1 text-xs font-semibold rounded-full border transition-colors ${
                  founderProfile.skillSets.includes(skill)
                    ? 'bg-accent-secondary/20 text-accent-secondary border-accent-secondary/30'
                    : 'bg-background-tertiary text-secondary border-color hover:border-white/50'
                }`}
              >
                {skill}
              </button>
            ))}
          </div>
        </div>

        {onGenerate && (
            <button
                id="tutorial-target-generate-button"
                onClick={onGenerate}
                disabled={isLoading}
                className="w-full flex items-center justify-center bg-accent-secondary text-black font-bold py-3 px-6 rounded-lg shadow-lg transform transition-transform duration-150 hover:scale-105 disabled:bg-gray-700 disabled:cursor-not-allowed mt-2"
            >
                <Zap className="w-5 h-5 mr-2" />
                {isLoading ? 'GENERATING...' : 'GENERATE VENTURES'}
            </button>
        )}
      </div>
    </div>
  );
});

export default InputCriteria;