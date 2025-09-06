import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { initializeAdminCredentials } from './utils/initializeAdminCredentials.js';

// Initialize admin credentials in Firestore
initializeAdminCredentials();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
