import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import './index.css';
import { initPwa } from './lib/pwa';
import { LanguageProvider } from './i18n';
import { Analytics } from '@vercel/analytics/react';

// Local previews and test runs have no /_vercel/insights endpoint, so analytics only loads on a real host.
const LOCAL_HOST = ['localhost', '127.0.0.1', '[::1]', ''].includes(window.location.hostname);

initPwa();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <LanguageProvider><App /></LanguageProvider>
      {/* Vercel Web Analytics: anonymous, no cookies, renders nothing. Numbers show only in the owner's Vercel dashboard. */}
      {!LOCAL_HOST && <Analytics />}
    </ErrorBoundary>
  </React.StrictMode>
);
