import { useEffect, useState } from 'react';

export type RouteName = 'home' | 'catalog' | 'app' | 'downloads' | 'favorites' | 'profile' | 'admin';

export interface Route {
  name: RouteName;
  id?: string;
  params: URLSearchParams;
}

function parse(): Route {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  const [path, query = ''] = raw.split('?');
  const parts = path.split('/').filter(Boolean);
  const params = new URLSearchParams(query);
  switch (parts[0]) {
    case 'catalog':
      return { name: 'catalog', params };
    case 'app':
      return { name: 'app', id: parts[1], params };
    case 'downloads':
      return { name: 'downloads', params };
    case 'favorites':
      return { name: 'favorites', params };
    case 'profile':
      return { name: 'profile', params };
    case 'admin':
      return { name: 'admin', params };
    default:
      return { name: 'home', params };
  }
}

export function navigate(to: string): void {
  window.location.hash = to;
}

export function useHashRoute(): Route {
  const [route, setRoute] = useState<Route>(parse);
  useEffect(() => {
    const onChange = () => {
      setRoute(parse());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}
