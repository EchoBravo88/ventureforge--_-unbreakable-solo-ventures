
const MODEL_STORAGE_KEY = 'ventureforge-api-mode';
export type ApiMode = 'quality' | 'speed';

/**
 * Gets the current API mode preference from localStorage.
 * Defaults to 'quality'.
 */
export function getApiMode(): ApiMode {
  return (localStorage.getItem(MODEL_STORAGE_KEY) as ApiMode) || 'quality';
}

/**
 * Sets the API mode preference in localStorage and notifies the app of the change.
 * @param mode The new API mode to set.
 */
export function setApiMode(mode: ApiMode) {
  const currentMode = getApiMode();
  if (currentMode !== mode) {
    localStorage.setItem(MODEL_STORAGE_KEY, mode);
    // Dispatch a custom event to allow UI components to react to the change.
    window.dispatchEvent(new CustomEvent('api-mode-changed', { detail: { mode } }));
  }
}

/**
 * Returns the appropriate Gemini model name based on the selected API mode.
 * @param mode The current API mode.
 * @returns The model name string.
 */
export function getModelForMode(mode: ApiMode): string {
  return mode === 'quality' ? 'gemini-2.5-pro' : 'gemini-2.5-flash';
}
