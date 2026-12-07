import { createContext, useContext } from 'react';
import type { Stats } from '../core/types.ts';

export interface Recap {
  stats: Stats;
  groupName: string;
}

export interface RecapState {
  recap: Recap | null;
  setRecap: (recap: Recap | null) => void;
}

export const RecapContext = createContext<RecapState | null>(null);

/** Hasil analisis yang sedang ditonton. Hanya disimpan di memori, hilang saat halaman ditutup. */
export function useRecap(): RecapState {
  const value = useContext(RecapContext);
  if (!value) throw new Error('useRecap harus dipakai di dalam RecapProvider');
  return value;
}
