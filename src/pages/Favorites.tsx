import type { AppItem } from '../types';
import { useAppStore } from '../hooks/useAppStore';
import AppCard from '../components/AppCard';

export default function Favorites() {
  const { apps, favorites } = useAppStore();
  const list = favorites.map((id) => apps.find((a) => a.id === id)).filter((a): a is AppItem => a !== undefined);

  return (
    <>
      <h1 className="page-title">Избранное</h1>
      {list.length === 0 ? (
        <p className="empty">
          Здесь появятся сохранённые приложения. Нажмите сердечко в <a className="link" href="#/catalog">каталоге</a>.
        </p>
      ) : (
        list.map((a) => <AppCard key={a.id} app={a} withFavorite />)
      )}
    </>
  );
}
