import { useState } from 'react';
import type { Route } from '../hooks/useHashRoute';
import type { SortKey } from '../types';
import { useAppStore } from '../hooks/useAppStore';
import { filterApps, sortApps } from '../services/catalogService';
import AppCard from '../components/AppCard';
import Notice from '../components/Notice';
import SearchBar from '../components/SearchBar';

export default function Catalog({ route }: { route: Route }) {
  const { apps, categories, settings } = useAppStore();
  const [q, setQ] = useState(route.params.get('q') ?? '');
  const [cat, setCat] = useState(route.params.get('cat') ?? '');
  const [sort, setSort] = useState<SortKey>(settings.sort);
  const [onlyFile, setOnlyFile] = useState(false);

  const list = sortApps(filterApps(apps, { query: q, categoryId: cat, onlyWithFile: onlyFile }), sort);
  const filtered = Boolean(q || cat || onlyFile);

  const reset = () => {
    setQ('');
    setCat('');
    setOnlyFile(false);
  };

  return (
    <>
      <h1 className="page-title">Каталог</h1>
      <SearchBar value={q} onChange={setQ} />

      <div className="chips" role="tablist" aria-label="Категории">
        <button type="button" role="tab" aria-selected={cat === ''} className={`chip${cat === '' ? ' on' : ''}`} onClick={() => setCat('')}>
          Все
        </button>
        {categories.map((c) => (
          <button key={c.id} type="button" role="tab" aria-selected={cat === c.id} className={`chip${cat === c.id ? ' on' : ''}`} onClick={() => setCat(c.id)}>
            {c.name}
          </button>
        ))}
      </div>

      <div className="toolbar">
        <label className="select">
          <span>Сортировка</span>
          <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
            <option value="new">Сначала новые</option>
            <option value="name">По названию</option>
            <option value="size">По размеру</option>
          </select>
        </label>
        <label className="check">
          <input type="checkbox" checked={onlyFile} onChange={(e) => setOnlyFile(e.target.checked)} />
          <span>Только с файлом</span>
        </label>
      </div>

      <p className="count">Приложений: {list.length}</p>
      {list.length === 0 ? (
        <Notice>
          Ничего не найдено. {filtered && <button type="button" className="link-btn" onClick={reset}>Сбросить фильтры</button>}
        </Notice>
      ) : (
        list.map((a) => <AppCard key={a.id} app={a} withFavorite />)
      )}
    </>
  );
}
