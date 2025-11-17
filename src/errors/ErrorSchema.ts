
export interface CanonicalError extends Error {
  errorCode?: string; // e.g., 'NETWORK_ERROR', 'AUTH_TOKEN_EXPIRED'
  isOperational?: boolean; // True if it's a known, handled error
  metadata?: Record<string, any>; // Additional context
}
