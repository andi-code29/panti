import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import './index.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './styles/bootstrap-theme.css';
import App from './App.tsx';

registerSW({
  immediate: true,
  onOfflineReady() {
    window.dispatchEvent(new CustomEvent('baksos-offline-ready'));
  },
  onRegisteredSW(_swUrl, registration) {
    if (registration?.active) {
      window.dispatchEvent(new CustomEvent('baksos-offline-ready'));
    }
  },
});

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.addEventListener('message', (event) => {
    if (event.data?.type === 'OFFLINE_READY') {
      window.dispatchEvent(new CustomEvent('baksos-offline-ready'));
    }
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
