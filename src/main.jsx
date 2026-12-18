import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import './index.css';
import { initPwa } from './lib/pwa';
import { LanguageProvider } from './i18n';
import { Analytics } from '@vercel/analytics/react';

initPwa();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <LanguageProvider><App /></LanguageProvider>
      {/* Vercel Web Analytics: anonymous, no cookies, renders nothing. Numbers show only in the owner's Vercel dashboard. */}
      <Analytics />
    </ErrorBoundary>
  </React.StrictMode>
);
