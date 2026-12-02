import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

// Activate preloaded Google Fonts stylesheet without render-blocking or inline JS (CSP-safe)
const preloadLink = document.getElementById('google-fonts-preload') as HTMLLinkElement | null;
if (preloadLink && preloadLink.rel === 'preload') {
  preloadLink.rel = 'stylesheet';
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
