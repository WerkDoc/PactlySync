import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App';
import { SettingsProvider } from './features/settings/SettingsProvider';
import './index.css';

registerSW({ immediate: true });

// iOS Safari ignoriert user-scalable=no – Pinch-Zoom zusätzlich per Gesten-Events unterbinden
const preventDefault = (e: Event) => e.preventDefault();
for (const type of ['gesturestart', 'gesturechange', 'gestureend']) {
  document.addEventListener(type, preventDefault, { passive: false });
}
document.addEventListener(
  'touchmove',
  (e) => {
    if (e.touches.length > 1) e.preventDefault();
  },
  { passive: false },
);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SettingsProvider>
      <App />
    </SettingsProvider>
  </StrictMode>,
);
