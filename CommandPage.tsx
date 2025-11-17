
import React, { useState, useCallback, useMemo } from 'react';
import { ShieldHalf } from 'lucide-react';

// Utility for formatting time (e.g., 3.5 becomes 3h 30m)
const formatHours = (hours: number): string => {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return `${h}h ${m}m`;
};

// --- Component Definition: InputCard ---
// Note: Added 'rawValue' prop for reliable constraint checking against the number state.
const InputCard: React.FC<{
    title: string;
    value: string;
    unit: string;
    children: React.ReactNode;
    constraintCheck: { limit: number; unit: string };
    rawValue: number;
}> = ({ title, value, unit, children, constraintCheck, rawValue }) => {
  
  // Helper component to check the constraint status in plain English
  const ConstraintHelper = () => {
    let isViolated = false;
    const limitValue = constraintCheck.limit;
    
    // Use the reliable raw number for comparison
    const currentValue = rawValue;

    // Check violation
    if (currentValue > limitValue) {
        isViolated = true;
    }

    // Plain English Status Messages
    const colorClasses = isViolated 
      ? 'bg-red-900/50 border-danger-color text-danger-color' 
      : 'bg-green-900/50 border-accent-secondary text-accent-secondary';
    const message = isViolated 
      ? `BREACH: Limit (${limitValue}${constraintCheck.unit}) EXCEEDED`
      : 'MANDATE MET: Constraint Approved';

    return (
      <span className={`inline-flex items-center px-3 py-1 text-sm font-semibold rounded-full border ${colorClasses}`}>
        {message}
      </span>
    );
  };
  
  return (
    <div className="card-bg p-6 rounded-xl shadow-lg hover:shadow-2xl hover:shadow-accent/10 transition duration-300 border border-color text-center">
      <h3 className="text-lg font-semibold text-primary mb-2">{title}</h3>
      <div className="text-4xl font-extrabold text-accent">
        {value}
        <span className="text-base font-medium text-secondary ml-1">{unit}</span>
      </div>
      <div className="mt-4 flex flex-col space-y-2 items-center">
        <ConstraintHelper />
        <div className="w-full">
            {children}
        </div>
      </div>
    </div>
  );
};


const CommandPage: React.FC = () => {
  // Axiomatic Constraints (The Core Mandate)
  const MAX_LABOR_HOURS = 3.5;
  const INITIAL_CAPITAL_LIMIT = 149;
  
  // Initial, anti-fragile state values
  const INITIAL_LABOR = 2.8;
  const INITIAL_CAPITAL = 120;

  const [laborHours, setLaborHours] = useState(INITIAL_LABOR);
  const [capitalCost, setCapitalCost] = useState(INITIAL_CAPITAL);

  // --- Handlers ---
  const handleLaborChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setLaborHours(isNaN(val) ? 0 : val);
  }, []);

  const handleCapitalChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setCapitalCost(isNaN(val) ? 0 : val);
  }, []);
  
  // Function to clear results and reset state
  const handleReset = useCallback(() => {
    setLaborHours(INITIAL_LABOR);
    setCapitalCost(INITIAL_CAPITAL);
  }, []);

  // Memoized formatted display value
  const formattedLaborHours = useMemo(() => formatHours(laborHours), [laborHours]);

  // --- Custom Button Component ---
  const ResetButton: React.FC<{ onClick: () => void }> = ({ onClick }) => (
    <button
        onClick={onClick}
        className="w-full py-3 px-6 rounded-lg font-semibold transition-all duration-200 shadow-md bg-background-tertiary text-primary hover:bg-white/5 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-accent"
    >
        Clear Results & Reset to Initial Mandate
    </button>
  );

  return (
    <main className="min-h-full p-4 sm:p-8 font-sans">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-extrabold text-primary font-display flex items-center justify-center gap-3">
            <ShieldHalf size={36} className="text-accent"/>
            Anti-Fragility Dashboard
        </h1>
        <p className="mt-2 text-xl text-secondary">Enforcing the Core Mandate: Human and Financial Limits</p>
      </div>

      <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Input Card for Labor Hours */}
        <InputCard
          title="Projected Daily Human Labor"
          value={formattedLaborHours}
          rawValue={laborHours} // Pass raw value for strict comparison
          unit="/ day"
          constraintCheck={{ limit: MAX_LABOR_HOURS, unit: 'h' }}
        >
          <label className="text-sm font-medium text-secondary block mt-2 text-left">
            Simulate Daily Labor (Hours 0.0 to 10.0):
            <input
              type="number"
              step="0.1"
              min="0"
              max="10"
              value={laborHours}
              onChange={handleLaborChange}
              className="mt-1 block w-full rounded-lg bg-background-primary border border-color shadow-sm focus:border-accent focus:ring-accent p-2 text-center"
            />
          </label>
        </InputCard>

        {/* Input Card for Capital Cost */}
        <InputCard
          title="Initial Capital Cost"
          value={`$${capitalCost}`}
          rawValue={capitalCost} // Pass raw value for strict comparison
          unit="USD"
          constraintCheck={{ limit: INITIAL_CAPITAL_LIMIT, unit: '$' }}
        >
          <label className="text-sm font-medium text-secondary block mt-2 text-left">
            Simulate Initial Cost ($):
            <input
              type="number"
              step="1"
              min="0"
              max="500"
              value={capitalCost}
              onChange={handleCapitalChange}
              className="mt-1 block w-full rounded-lg bg-background-primary border border-color shadow-sm focus:border-accent focus:ring-accent p-2 text-center"
            />
          </label>
        </InputCard>
        
      </div>
      
      {/* Reset Button */}
      <div className="max-w-4xl mx-auto mt-6">
        <ResetButton onClick={handleReset} />
      </div>

      <footer className="mt-10 text-center text-sm text-secondary">
        <p className="font-semibold text-primary">The Core Mandate (Simplified):</p>
        <p>Daily Human Labor must not exceed {formatHours(MAX_LABOR_HOURS)} | Initial Capital must not exceed ${INITIAL_CAPITAL_LIMIT}</p>
      </footer>
    </main>
  );
};

export default CommandPage;
