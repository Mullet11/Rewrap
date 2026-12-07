import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './styles/index.css';
import { prepareWorker } from './workers/client.ts';

const root = document.getElementById('root');
if (!root) throw new Error('Elemen #root tidak ditemukan');

prepareWorker();

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
