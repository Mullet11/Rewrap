import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './styles/index.css';
import { prepareWorker } from './workers/client.ts';

const root = document.getElementById('root');
if (!root) throw new Error('Elemen #root tidak ditemukan');

prepareWorker();
// Modul pembuat PNG dimuat sekarang, bukan saat tombol Simpan gambar ditekan.
void import('./share/renderPng.ts');

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
