import React from 'react';
import ReactDOM from 'react-dom/client';
import App from '../../src/App.jsx';
import ErrorBoundary from '../../src/components/ErrorBoundary.jsx';
import '../../src/index.css';
import { seedIfEmpty } from './seed';

// بذر البيانات قبل أول تحميل (مرة واحدة بس، إعادة التحميل بتحافظ على المستند)
seedIfEmpty();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);
