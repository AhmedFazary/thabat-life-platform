import React from 'react';
import ReactDOM from 'react-dom/client';
import App from '../../src/App.jsx';
import ErrorBoundary from '../../src/components/ErrorBoundary.jsx';
import '../../src/index.css';
import { seedIfEmpty } from './seed';
import { initPwa } from '../../src/lib/pwa';
import { LanguageProvider } from '../../src/i18n';

// بذر البيانات قبل أول تحميل (مرة واحدة بس، إعادة التحميل بتحافظ على المستند)
seedIfEmpty();
initPwa();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <LanguageProvider><App /></LanguageProvider>
    </ErrorBoundary>
  </React.StrictMode>
);
