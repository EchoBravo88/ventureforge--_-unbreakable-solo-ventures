
const CACHE_VERSION = 'ventureforge-cache-v7';
// Expanded asset list to cache the full application shell for instant subsequent loads.
const CORE_ASSETS = [
  '/',
  './index.html',
  './manifest.webmanifest',
  './index.tsx',
  './App.tsx',
  './GeneratorView.tsx',
  './LandingPage.tsx',
  './ClaimedVenturesPage.tsx',
  './ProfilePage.tsx',
  './VentureDetailModal.tsx',
  './SynthesisView.tsx',
  './types.ts',
  './contexts/VentureContext.tsx',
  './services/geminiService.ts',
  './services/oracleService.ts',
  './services/enhancementService.ts',
  './services/dataUtils.ts',
  './components/Header.tsx',
  './components/SideNav.tsx',
  './components/InputCriteria.tsx',
  './components/ClaimedVenturesSidebar.tsx',
  './components/VentureCard.tsx',
  './components/VentureAnalysis.tsx',
  './components/Modal.tsx',
  './WelcomeModal.tsx',
  './components/TutorialModal.tsx',
  './components/NotificationCenter.tsx',
  './components/Accordion.tsx',
  './components/Gauge.tsx',
  './components/LoginModal.tsx',
  './components/Spinner.tsx',
  './components/VentureRadarChart.tsx',
  './components/FirstClaimModal.tsx',
  // New Pages
  './KnowledgePage.tsx',
  './ArenaPage.tsx',
  './LaunchpadPage.tsx',
  './LogbookPage.tsx',
  './MarketSignalsPage.tsx',
  // New Components
  './data/KnowledgeBase.ts',
  './components/VentureSelector.tsx',
  './components/ComparisonTable.tsx',
  './components/AssetViewer.tsx',
  './components/InteractiveChecklist.tsx',
  './components/MarkdownEditor.tsx',
  './components/SignalCard.tsx',
  // New Error Resilience System Files
  './src/config/ERCService.ts',
  './src/utils/AxiosErrorInterceptor.ts',
  './src/services/LogService.ts',
  './src/errors/ErrorSchema.ts',
  './src/components/ErrorBoundary/ErrorBoundary.tsx',
  './src/components/ErrorBoundary/DynamicErrorBoundary.tsx',
  './src/components/ErrorBoundary/DefaultFallbackUI.tsx',
  './src/components/fallback/NetworkFallback.tsx',
  './src/components/fallback/DataLoadFallback.tsx'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then((cache) => {
        console.log('Service Worker: Caching core assets');
        return cache.addAll(CORE_ASSETS);
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key !== CACHE_VERSION).map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') {
    return;
  }

  // Cache-first strategy for app shell assets.
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      // For assets not in the pre-cache (like fonts or dynamic imports),
      // fetch from network and cache for next time.
      return fetch(event.request).then((networkResponse) => {
        if (networkResponse && networkResponse.ok) {
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_VERSION).then(cache => {
            cache.put(event.request, responseToCache);
          });
        }
        return networkResponse;
      });
    })
  );
});