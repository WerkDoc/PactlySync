import { useCallback, useEffect, useState } from 'react';

export type Route = 'dashboard' | 'contracts' | 'settings';
const ROUTES: Route[] = ['dashboard', 'contracts', 'settings'];

function read(): Route {
  const h = window.location.hash.replace(/^#\/?/, '') as Route;
  return ROUTES.includes(h) ? h : 'dashboard';
}

/** Minimaler Hash-Router – funktioniert ohne Server-Rewrites auf GitHub Pages. */
export function useHashRoute() {
  const [route, setRoute] = useState<Route>(read);

  useEffect(() => {
    const onChange = () => setRoute(read());
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  // replaceState statt neuem History-Eintrag: kein „Zurück“-Wischen vom linken Rand
  const navigate = useCallback((r: Route) => {
    window.history.replaceState(null, '', `#/${r}`);
    setRoute(r);
    window.scrollTo({ top: 0 });
  }, []);

  return { route, navigate };
}
