import type { AppItem } from '../types';
import { useAppStore } from '../hooks/useAppStore';
import { formatSize } from '../utils/format';
import { hasFile, latest } from '../services/catalogService';
import AppIcon from './AppIcon';
import { HeartIcon } from './Icons';

interface Props {
  app: AppItem;
  variant?: 'tile' | 'row';
  /** Показать кнопку избранного в строке */
  withFavorite?: boolean;
}

export default function AppCard({ app, variant = 'row', withFavorite = false }: Props) {
  const { categories, favorites, toggleFavorite } = useAppStore();
  const cat = categories.find((c) => c.id === app.categoryId)?.name ?? 'Без категории';
  const v = latest(app);
  const isFav = favorites.includes(app.id);

  if (variant === 'tile') {
    return (
      <a className="tile" href={`#/app/${app.id}`}>
        <AppIcon app={app} size={68} />
        <span className="tile-name">{app.name}</span>
        <span className="tile-sub">{cat}</span>
      </a>
    );
  }

  return (
    <div className="row-card">
      <a className="row-main" href={`#/app/${app.id}`}>
        <AppIcon app={app} size={52} />
        <span className="row-text">
          <span className="row-title">{app.name}</span>
          <span className="row-sub">{app.developer} · {cat}</span>
          <span className="row-meta">
            v{v?.version ?? '—'} · {formatSize(v?.sizeMb ?? 0)}
            {!hasFile(app) && <span className="badge badge-muted">файл не подключён</span>}
          </span>
        </span>
      </a>
      {withFavorite && (
        <button
          type="button"
          className={`icon-btn fav${isFav ? ' on' : ''}`}
          onClick={() => toggleFavorite(app.id)}
          aria-label={isFav ? 'Убрать из избранного' : 'Добавить в избранное'}
          aria-pressed={isFav}
        >
          <HeartIcon filled={isFav} />
        </button>
      )}
    </div>
  );
}
