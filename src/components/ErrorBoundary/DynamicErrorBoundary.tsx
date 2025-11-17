import React, { ReactNode, useState, useEffect } from 'react';
import ErrorBoundary from './ErrorBoundary';
import { ERCService, ErrorResilienceContract } from '../../config/ERCService';
import { NetworkFallback } from '../fallback/NetworkFallback';
import { DataLoadFallback } from '../fallback/DataLoadFallback';
import { DefaultFallbackUI } from './DefaultFallbackUI';
import { CanonicalError } from '../../errors/ErrorSchema';

// Explicit mapping ensures clarity and type safety for fallback component selection.
const FallbackComponentMap = {
  NetworkFallback: NetworkFallback,
  DataLoadFallback: DataLoadFallback,
  DefaultFallback: DefaultFallbackUI,
};

interface DynamicBoundaryProps {
  children: ReactNode;
}

/**
 * THE DYNAMIC ERROR BOUNDARY: A Configuration-Driven, Load-Protected Wrapper
 * This component uses an explicit loading state to ensure its resilience contract is loaded and available
 * before the main application components are mounted, preventing critical render failures (Black Screen).
 */
export const DynamicErrorBoundary: React.FC<DynamicBoundaryProps> = ({ children }) => {
  // 1. STATE INITIALIZATION: Always start with a default contract as the fail-safe baseline.
  const [contract, setContract] = useState<ErrorResilienceContract>(ERCService.getDefaultContract());
  // 2. PROPHYLACTIC STATE: The most critical addition to track asynchronous status.
  const [isLoading, setIsLoading] = useState(true); 

  useEffect(() => {
    // The asynchronous operation logic is encapsulated within useEffect's side-effect boundary.
    ERCService.getContract()
      .then(latestContract => {
        // On success, update the contract state.
        setContract(latestContract);
      })
      .catch(error => {
        // On network/service failure, log the severe error but rely on the already-set default contract.
        console.error("FATAL_NETWORK_ERROR: Contract fetch failed. Application stability preserved via default contract.", error);
      })
      .finally(() => {
        // Guarantees the loading state is turned off, irrespective of success or failure.
        setIsLoading(false);
      });
  }, []);

  // 3. THE CRITICAL GUARD CLAUSE (Black Screen Eliminator):
  if (isLoading) {
    // This immediately halts further rendering logic, preventing the crash.
    return <div data-status='loading-config-guard' style={{ color: 'white', padding: '2rem', textAlign: 'center' }}>Loading Core Resilience Configuration... Please Wait.</div>;
  }

  // 4. RUNTIME FALLBACK RESOLUTION LOGIC: Only executed when contract load is complete.
  const selectFallback = (error: Error) => {
    const canonicalError = error as CanonicalError;
    const errorCode = canonicalError?.errorCode || 'UNHANDLED_RUNTIME_EXCEPTION';

    // Uses Optional Chaining (`?.`) for defense against incomplete contract structures.
    const componentName = contract?.fallbackMap?.[errorCode];

    if (componentName && FallbackComponentMap[componentName]) {
      return FallbackComponentMap[componentName];
    }

    return DefaultFallbackUI; // The ultimate safety net.
  };

  const CustomErrorFallback: React.ComponentType<{ error: Error; resetError: () => void }> = (props) => {
    // The Fallback component is dynamically resolved.
    const Fallback = selectFallback(props.error);
    return <Fallback {...props} />;
  };

  // 5. Final Render: Mount the base ErrorBoundary with the safe, dynamic configuration.
  return (
    <ErrorBoundary errorFallback={CustomErrorFallback}>
      {children}
    </ErrorBoundary>
  );
};
