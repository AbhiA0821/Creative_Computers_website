import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/index.css';

// Start fetching the 3D hero scene chunk immediately in parallel with initial render on Home
if (typeof window !== 'undefined' && window.location.pathname === '/') {
  void import('@/components/HeroScene3D');
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
