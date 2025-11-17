
const mockERC = {
  isRemediationActive: true,
  reloadThreshold: 75,
  sandboxedComponents: ['LegacyWidget', 'ThirdPartyAd'],
  fallbackMap: {
    'NETWORK_ERROR': 'NetworkFallback',
    'AUTH_TOKEN_EXPIRED': 'DataLoadFallback'
  },
  retryTimeoutMs: 5000
};

const api = {
  get: (url: string): Promise<{ data: any }> => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (url === '/api/v1/config/resilience') {
          // Simulate a potential network failure to test fallbacks
          if (Math.random() > 0.95) {
             const networkError = new Error("Failed to fetch ERC: Simulated network failure.") as any;
             networkError.errorCode = 'NETWORK_ERROR';
             return reject(networkError);
          }
          resolve({ data: mockERC });
        } else {
          resolve({ data: {} });
        }
      }, 50); // simulate network delay
    });
  }
};

export default api;
