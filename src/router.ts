import { useEffect, useState } from 'react';

export type Route = 'landing' | 'tutorial' | 'upload' | 'story' | 'summary';

const HASHES: Record<Route, string> = {
  landing: '#/',
  tutorial: '#/cara-export',
  upload: '#/unggah',
  story: '#/rekap',
  summary: '#/ringkasan',
};

function routeFromHash(hash: string): Route {
  const found = (Object.keys(HASHES) as Route[]).find((route) => HASHES[route] === hash);
  return found ?? 'landing';
}

/** Router hash sederhana. Tombol back di HP tetap bekerja tanpa server. */
export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => routeFromHash(window.location.hash));
  useEffect(() => {
    const onChange = (): void => {
      setRoute(routeFromHash(window.location.hash));
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}

export function href(route: Route): string {
  return HASHES[route];
}

export function navigate(route: Route): void {
  window.location.hash = HASHES[route];
}
