import { useCallback, useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

let savedPromptEvent: BeforeInstallPromptEvent | null = null;

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    savedPromptEvent = e as BeforeInstallPromptEvent;
  });
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(
    () => savedPromptEvent
  );
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isAndroid, setIsAndroid] = useState(false);
  const [isEmbedded, setIsEmbedded] = useState(false);
  const [isOfflineReady, setIsOfflineReady] = useState(false);
  const [isWarmingCache, setIsWarmingCache] = useState(false);

  const checkOfflineReady = useCallback(async () => {
    try {
      if (!('caches' in window)) return;
      const keys = await caches.keys();
      if (keys.length > 0) {
        const homeMatch = await caches.match('/');
        const manifestMatch = await caches.match('/manifest.webmanifest');
        if (homeMatch || manifestMatch || keys.some((k) => k.startsWith('baksos-zc-'))) {
          setIsOfflineReady(true);
        }
      }
    } catch {
      // Ignore cache API restrictions
    }
  }, []);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    try {
      setIsEmbedded(window.self !== window.top);
    } catch {
      setIsEmbedded(true);
    }

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));
    setIsAndroid(/android/.test(ua));

    if (savedPromptEvent) {
      setDeferredPrompt(savedPromptEvent);
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      savedPromptEvent = e as BeforeInstallPromptEvent;
      setDeferredPrompt(savedPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      savedPromptEvent = null;
      setDeferredPrompt(null);
    };

    const handleOfflineReady = () => {
      setIsOfflineReady(true);
      setIsWarmingCache(false);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    window.addEventListener('baksos-offline-ready', handleOfflineReady);

    checkOfflineReady();

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      window.removeEventListener('baksos-offline-ready', handleOfflineReady);
    };
  }, [checkOfflineReady]);

  const warmOfflineCache = useCallback(async () => {
    setIsWarmingCache(true);
    try {
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.ready;
        reg.active?.postMessage({ type: 'WARM_OFFLINE_CACHE' });
      }
      if ('caches' in window) {
        const cache = await caches.open('baksos-zc-shell-v2');
        await Promise.allSettled([
          cache.add('/'),
          cache.add('/manifest.webmanifest'),
          cache.add('/photos/site_1.jpg'),
          cache.add('/photos/drive_oct23_0.jpg'),
          cache.add('/photos/drive_oct23_1.jpg'),
          cache.add('/photos/drive_sep11_0.jpg'),
          cache.add('/photos/drive_aug31_0.jpg'),
          cache.add('/photos/site_5.jpg'),
          cache.add('/photos/site_7.jpg'),
        ]);
      }
      setIsOfflineReady(true);
    } catch {
      // Ignore errors if offline
    } finally {
      setIsWarmingCache(false);
    }
  }, []);

  const install = async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      savedPromptEvent = null;
      setDeferredPrompt(null);
      await warmOfflineCache();
      return true;
    }
    return false;
  };

  return {
    isInstallable: !!deferredPrompt,
    isInstalled,
    isIOS,
    isAndroid,
    isEmbedded,
    isOfflineReady,
    isWarmingCache,
    warmOfflineCache,
    install,
  };
}
