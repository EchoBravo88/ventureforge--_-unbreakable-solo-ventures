
import { getApiMode } from './apiModeManager';

const HIGH_LATENCY_THRESHOLD_MS = 15000; // 15 seconds

/**
 * Wraps an async API call to monitor its execution time.
 * If the call using a 'pro' model takes too long, it dispatches a
 * custom 'high-latency-detected' event for the application to handle.
 * @param apiCall The asynchronous function to execute and monitor.
 * @param modelUsed The name of the model being called.
 * @returns The result of the apiCall.
 */
export async function withLatencyMonitoring<T>(apiCall: () => Promise<T>, modelUsed: string): Promise<T> {
  const startTime = Date.now();
  try {
    return await apiCall();
  } finally {
    const duration = Date.now() - startTime;
    // Only trigger for the high-quality model, and only if we aren't already in speed mode.
    if (modelUsed.includes('pro') && duration > HIGH_LATENCY_THRESHOLD_MS && getApiMode() !== 'speed') {
      console.warn(`High latency detected: ${duration}ms on ${modelUsed}. Dispatching event.`);
      window.dispatchEvent(new CustomEvent('high-latency-detected'));
    }
  }
}
