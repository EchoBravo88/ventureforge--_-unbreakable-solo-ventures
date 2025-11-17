
import React, { createContext, useContext, ReactNode } from 'react';
import { VentureContextType } from '../types';

const VentureContext = createContext<VentureContextType | undefined>(undefined);

export const useVenture = (): VentureContextType => {
  const context = useContext(VentureContext);
  if (!context) {
    throw new Error('useVenture must be used within a VentureProvider');
  }
  return context;
};

interface VentureProviderProps {
  children: ReactNode;
  value: VentureContextType;
}

export const VentureProvider: React.FC<VentureProviderProps> = ({ children, value }) => {
  return (
    <VentureContext.Provider value={value}>
      {children}
    </VentureContext.Provider>
  );
};