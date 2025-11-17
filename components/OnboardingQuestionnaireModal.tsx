import React, { useState } from 'react';
import Modal from './Modal';
import { ChevronLeft, ChevronRight, Info } from 'lucide-react';

interface OnboardingQuestionnaireModalProps {
  isOpen: boolean;
  onSubmit: (answers: { [key: string]: string | number } | null) => void;
}

const QUESTIONS = [
  // Page 1: Mindset & Motivation
  {
    page: 1,
    id: 'primaryMotivation',
    question: 'What is your primary motivation for starting a business?',
    type: 'multiple-choice',
    options: ['Financial Freedom', 'Making a Positive Impact', 'Solving a Hard Problem', 'Personal Autonomy'],
  },
  {
    page: 1,
    id: 'coreDriver',
    question: 'What is the deepest "why" behind your entrepreneurial drive?',
    type: 'multiple-choice',
    options: ['To build a legacy', 'To achieve personal freedom', 'To solve a problem I care about', 'To prove something to myself/others'],
  },
  {
    page: 1,
    id: 'failureView',
    question: 'How do you view failure?',
    type: 'multiple-choice',
    options: ['A learning opportunity to embrace', 'A necessary evil to be minimized', 'A sign that the idea was wrong', 'A major personal setback'],
  },
  {
    page: 1,
    id: 'trendCuriosity',
    question: 'Which emerging trend are you most curious about?',
    type: 'multiple-choice',
    options: ['Decentralized Finance (DeFi)', 'The Creator Economy', 'Longevity & Biohacking', 'The Future of Remote Work'],
  },
  // Page 2: Style
  {
    page: 2,
    id: 'workPace (1-100)',
    question: "What's your ideal pace of work?",
    type: 'slider',
    labels: ['Slow & steady', 'Fast & intense'],
  },
  {
    page: 2,
    id: 'publicRoleComfort (1-100)',
    question: 'How comfortable are you being the public face of your company (sales, marketing, PR)?',
    type: 'slider',
    labels: ['Behind the scenes', 'In the spotlight'],
  },
  {
    page: 2,
    id: 'decisionMakingStyle (1-100)',
    question: 'How do you prefer to make critical decisions?',
    type: 'slider',
    labels: ['Purely data-driven', 'Purely intuitive'],
  },
  {
    page: 2,
    id: 'socialImpactImportance (1-100)',
    question: 'How important is it that your work has a direct, measurable social or environmental impact?',
    type: 'slider',
    labels: ['Not a primary factor', 'The most important factor'],
  },
  // Page 3: Strategy
  {
    page: 3,
    id: 'biggestChallenge',
    question: 'What do you perceive as your biggest personal challenge as a founder?',
    type: 'multiple-choice',
    options: ['Staying motivated & disciplined', 'Making tough decisions', 'Managing finances', 'Selling & marketing'],
  },
   {
    page: 3,
    id: 'meaningfulWork',
    question: 'A successful venture is one that...',
    type: 'multiple-choice',
    options: ['Generates passive income', 'Is recognized as innovative', 'Has a positive community impact', 'Allows me to master a skill'],
  },
  {
    page: 3,
    id: 'valuePropositionFocus',
    question: 'Which value proposition is most appealing to you?',
    type: 'multiple-choice',
    options: ['Highest quality product', 'Most affordable price', 'Most innovative solution', 'Best customer service'],
  },
  {
    page: 3,
    id: 'longTermGoal',
    question: 'What is your long-term goal for a successful venture?',
    type: 'multiple-choice',
    options: ['Build a lifestyle business', 'Grow and sell for profit', 'Build a lasting legacy brand', 'Use as a stepping stone'],
  },
];

const TOTAL_PAGES = 3;

const OnboardingQuestionnaireModal: React.FC<OnboardingQuestionnaireModalProps> = ({ isOpen, onSubmit }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [answers, setAnswers] = useState<{ [key: string]: string | number }>({});

  const handleAnswerChange = (id: string, value: string | number) => {
    setAnswers(prev => ({ ...prev, [id]: value }));
  };

  const currentQuestions = QUESTIONS.filter(q => q.page === currentPage);
  const isLastPage = currentPage === TOTAL_PAGES;

  const headerContent = (
    <div className="w-full">
      <h2 className="text-xl font-bold">Founder Profile Calibration</h2>
      <div className="mt-2 w-full bg-border-color rounded-full h-1.5">
        <div 
          className="bg-accent h-1.5 rounded-full transition-all duration-300" 
          style={{ width: `${(currentPage / TOTAL_PAGES) * 100}%` }}
        ></div>
      </div>
    </div>
  );

  return (
    <Modal isOpen={isOpen} onClose={() => onSubmit(null)} title="" headerContent={headerContent} showCloseButton={false}>
      <div className="p-2 space-y-6">
        <div className="text-center">
            <p className="text-secondary text-sm">Answering these optional questions helps us forge ventures that are a better fit for you.</p>
        </div>

        <div className="space-y-8">
            {currentQuestions.map(q => (
                <div key={q.id}>
                    <label className="block text-sm font-medium text-primary mb-3">{q.question}</label>
                    {q.type === 'multiple-choice' && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {q.options?.map(option => (
                                <button key={option} onClick={() => handleAnswerChange(q.id, option)}
                                className={`p-3 text-sm rounded-md border text-left transition-colors ${answers[q.id] === option ? 'bg-accent/20 border-accent' : 'bg-background-tertiary border-color hover:border-white/50'}`}>
                                    {option}
                                </button>
                            ))}
                        </div>
                    )}
                    {q.type === 'slider' && (
                        <div>
                            <input
                                type="range"
                                min="1" max="100"
                                value={answers[q.id] as number || 50}
                                onChange={(e) => handleAnswerChange(q.id, parseInt(e.target.value))}
                                className="w-full"
                            />
                            <div className="flex justify-between text-xs text-secondary mt-1">
                                <span>{q.labels?.[0]}</span>
                                <span>{q.labels?.[1]}</span>
                            </div>
                        </div>
                    )}
                </div>
            ))}
        </div>

        <div className="border-t border-color pt-4 mt-8 flex justify-between items-center">
             <button onClick={() => onSubmit(null)} className="text-sm text-secondary hover:text-primary">
                Skip for now
             </button>
             <div className="flex items-center gap-2">
                {currentPage > 1 && (
                    <button onClick={() => setCurrentPage(p => p - 1)} className="flex items-center gap-2 py-2 px-4 text-sm font-semibold rounded-md bg-background-tertiary border border-color hover:bg-white/5">
                        <ChevronLeft size={16} /> Previous
                    </button>
                )}
                {isLastPage ? (
                    <button onClick={() => onSubmit(answers)} className="flex items-center gap-2 py-2 px-4 text-sm font-semibold rounded-md bg-accent text-black hover:bg-accent-hover">
                        Submit Profile
                    </button>
                ) : (
                    <button onClick={() => setCurrentPage(p => p + 1)} className="flex items-center gap-2 py-2 px-4 text-sm font-semibold rounded-md bg-accent text-black hover:bg-accent-hover">
                        Next <ChevronRight size={16} />
                    </button>
                )}
             </div>
        </div>
        <div className="text-center text-xs text-secondary/70 flex items-center justify-center gap-1">
            <Info size={14} />
            <span>Your responses are saved locally and never sold. See our User Agreement for details.</span>
        </div>
        {isLastPage && (
            <p className="text-center text-xs text-secondary">
                For even more personalized results, visit the Settings page to complete a more detailed profile.
            </p>
        )}
      </div>
    </Modal>
  );
};

export default OnboardingQuestionnaireModal;
