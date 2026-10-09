import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
import 'bootstrap/dist/css/bootstrap.min.css';
import { ErrorBoundary } from 'react-error-boundary';
import { Error500 } from './components/errorpages/'; // Re-use your 500 page as the fallback
import { ThemeProvider } from './context/ThemeContext';
import './assets/styles/global-ui.css';// Import the centralized design system
import { BrowserRouter } from 'react-router-dom';

// =================================================================
// CAPACITOR SAFE-AREA INJECTION
// Forces Android/iOS to respect system navigation and notches
// =================================================================
const setupViewport = () => {
    let meta = document.querySelector('meta[name=viewport]');
    if (!meta) {
        meta = document.createElement('meta');
        meta.name = 'viewport';
        document.head.appendChild(meta);
    }
    // The "viewport-fit=cover" is the magic keyword for native mobile
    meta.content = 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover';
};

// Run the injection immediately before rendering the app
setupViewport();
// =================================================================

const root = ReactDOM.createRoot(document.getElementById('root'));

root.render(
  <React.StrictMode>
    <BrowserRouter>
    <ThemeProvider>
      <ErrorBoundary FallbackComponent={Error500}>
        <App />
      </ErrorBoundary>
    </ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();