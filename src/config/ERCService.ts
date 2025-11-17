import api from '../utils/AxiosErrorInterceptor';
import LogService from '../services/LogService';

/**
 * Defines the contract rules fetched from the remote configuration server.
 * These rules dynamically change the behavior of the Error Boundaries.
 */
export interface ErrorResilienceContract {
  // Global flag to enable/disable automated code fixes (RemediationAgent.py)
  isRemediationActive: boolean;
  // Threshold (0-100) for switching from soft reset to hard page reload
  reloadThreshold: number; 
  // List of component names that MUST be wrapped in the SandboxedRender utility
  sandboxedComponents: string[]; 
  // Specific fallback component to use for certain error codes
  fallbackMap: Record<string, 'NetworkFallback' | 'DataLoadFallback' | 'DefaultFallback'>;
  // Timeout in ms to wait before offering the user a retry button
  retryTimeoutMs: number; 
}

const ERC_ENDPOINT = '/api/v1/config/resilience';
let cachedERC: ErrorResilienceContract | null = null;

export const ERCService = {
  /**
   * Fetches the latest resilience contract from the server.
   * Uses caching to prevent excessive API calls.
   */
  async getContract(): Promise<ErrorResilienceContract> {
    if (cachedERC) {
      return cachedERC;
    }
    
    try {
      const response = await api.get(ERC_ENDPOINT);
      const contract: ErrorResilienceContract = response.data;
      cachedERC = contract;
      return contract;
    } catch (e) {
      // Log the failure to load the contract but return a safe default
      LogService.logCritical(new Error("Failed to load ERC contract."), { detail: e });
      return this.getDefaultContract();
    }
  },

  /**
   * Fallback contract for when the config service is unavailable.
   */
  getDefaultContract(): ErrorResilienceContract {
    return {
      isRemediationActive: true,
      reloadThreshold: 50, // Default to a moderate threshold
      sandboxedComponents: ['LegacyWidget', 'ThirdPartyAd'],
      fallbackMap: {
        'NETWORK_ERROR': 'NetworkFallback',
        'AUTH_TOKEN_EXPIRED': 'DataLoadFallback'
      },
      retryTimeoutMs: 5000 
    };
  }
};