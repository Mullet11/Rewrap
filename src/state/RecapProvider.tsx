import { useMemo, useState, type ReactNode } from 'react';
import { RecapContext, type Recap } from './recap.ts';

export function RecapProvider({ children }: { children: ReactNode }) {
  const [recap, setRecap] = useState<Recap | null>(null);
  const value = useMemo(() => ({ recap, setRecap }), [recap]);
  return <RecapContext.Provider value={value}>{children}</RecapContext.Provider>;
}
