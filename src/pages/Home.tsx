import { useState } from 'react';
import { useAppStore } from '../hooks/useAppStore';
import { filterApps, popularApps, recommendedApps, sortApps } from '../services/catalogService';
import AppCard from '../components/AppCard';
import Banners from '../components/Banner';
import Notice from '../components/Notice';
import SearchBar from '../components/SearchBar';
import { Section, Shelf } from '../components/Section';
import logo from '../assets/logo.svg';

export default function Home() {
  const { apps, favorites, openCounts } = useAppStore();
  const [q, setQ] = useState('');

  const results = q.trim() ? sortApps(filterApps(apps, { query: q, categoryId: '', onlyWithFile: false }), 'name') : null;
  const banners = apps.filter((a) => a.featured).slice(0, 4);
  const popular = popularApps(apps, openCounts).slice(0, 8);
  const recent = sortApps(apps, 'new').slice(0, 8);
  const recommended = recommendedApps(apps, favorites).slice(0, 6);

  return (
    <>
      <header className="brand">
        <img src={logo} alt="" width={36} height={36} />
        <h1>AppShelf</h1>
      </header>
      <SearchBar value={q} onChange={setQ} />

      {results ? (
        <Section title={`Найдено: ${results.length}`}>
          {results.length === 0 ? (
            <Notice>Ничего не нашлось по запросу «{q}». Проверьте написание или откройте каталог.</Notice>
          ) : (
            results.map((a) => <AppCard key={a.id} app={a} />)
          )}
        </Section>
      ) : apps.length === 0 ? (
        <Notice>Каталог пуст. Добавьте первое приложение в админ-панели (Профиль → Админ-панель).</Notice>
      ) : (
        <>
          <Banners apps={banners} />
          <Section title="Популярные" action={<a className="link" href="#/catalog">Все</a>}>
            <Shelf>{popular.map((a) => <AppCard key={a.id} app={a} variant="tile" />)}</Shelf>
          </Section>
          <Section title="Недавно добавленные">
            <Shelf>{recent.map((a) => <AppCard key={a.id} app={a} variant="tile" />)}</Shelf>
          </Section>
          {recommended.length > 0 && (
            <Section title="Рекомендации">
              {recommended.map((a) => <AppCard key={a.id} app={a} />)}
            </Section>
          )}
        </>
      )}
    </>
  );
}
