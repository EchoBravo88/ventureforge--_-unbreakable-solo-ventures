
import React, { useState, ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

interface AccordionProps {
  /**
   * A required string for accessibility (e.g., aria-label) and as a fallback display.
   */
  title: string;
  /**
   * Optional rich content (like icons and text) to display in the header.
   * If not provided, the plain `title` string will be used.
   */
  headerContent?: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

const Accordion: React.FC<AccordionProps> = ({ title, headerContent, children, defaultOpen = false }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="border border-color rounded-lg mb-2 card-bg overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex justify-between items-center p-3 text-left font-medium text-primary hover:bg-white/5 transition-colors duration-200"
        aria-expanded={isOpen}
        aria-label={title}
      >
        <span className="text-sm flex items-center gap-2">{headerContent || title}</span>
        <ChevronDown className={`w-5 h-5 text-secondary transition-transform duration-300 ${isOpen ? 'transform rotate-180' : ''}`} />
      </button>
      {isOpen && (
        <div className="p-4 border-t border-color bg-background-primary">
          {children}
        </div>
      )}
    </div>
  );
};

export default Accordion;