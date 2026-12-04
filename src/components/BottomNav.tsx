import type { ReactNode } from 'react';
import type { RouteName } from '../hooks/useHashRoute';
import { DownloadIcon, GridIcon, HeartIcon, HomeIcon, UserIcon } from './Icons';

const ITEMS: { to: string; name: RouteName; label: string; icon: ReactNode }[] = [
  { to: '/', name: 'home', label: 'Главная', icon: <HomeIcon /> },
  { to: '/catalog', name: 'catalog', label: 'Каталог', icon: <GridIcon /> },
  { to: '/downloads', name: 'downloads', label: 'Загрузки', icon: <DownloadIcon /> },
  { to: '/favorites', name: 'favorites', label: 'Избранное', icon: <HeartIcon /> },
  { to: '/profile', name: 'profile', label: 'Профиль', icon: <UserIcon /> },
];

export default function BottomNav({ active }: { active: RouteName }) {
  const current: RouteName = active === 'app' ? 'catalog' : active === 'admin' ? 'profile' : active;
  return (
    <nav className="bottom-nav" aria-label="Основная навигация">
      {ITEMS.map((it) => (
        <a key={it.name} href={`#${it.to}`} className={it.name === current ? 'active' : ''} aria-current={it.name === current ? 'page' : undefined}>
          {it.icon}
          <span>{it.label}</span>
        </a>
      ))}
    </nav>
  );
}
