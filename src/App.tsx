import { useEffect } from 'react';
import { AppStoreProvider, useAppStore } from './hooks/useAppStore';
import { navigate, useHashRoute } from './hooks/useHashRoute';
import { bindBackButton } from './services/telegram';
import BottomNav from './components/BottomNav';
import Home from './pages/Home';
import Catalog from './pages/Catalog';
import AppDetail from './pages/AppDetail';
import Downloads from './pages/Downloads';
import Favorites from './pages/Favorites';
import Profile from './pages/Profile';
import Admin from './pages/Admin';

function Shell() {
  const route = useHashRoute();
  const { settings, toast } = useAppStore();

  useEffect(() => {
    if (route.name === 'app' || route.name === 'admin') {
      bindBackButton(() => (window.history.length > 1 ? window.history.back() : navigate('/')));
    } else {
      bindBackButton(null);
    }
    return () => bindBackButton(null);
  }, [route.name]);

  let page;
  switch (route.name) {
    case 'catalog':
      page = <Catalog route={route} />;
      break;
    case 'app':
      page = <AppDetail id={route.id} />;
      break;
    case 'downloads':
      page = <Downloads />;
      break;
    case 'favorites':
      page = <Favorites />;
      break;
    case 'profile':
      page = <Profile />;
      break;
    case 'admin':
      page = <Admin />;
      break;
    default:
      page = <Home />;
  }

  return (
    <div className={`shell${settings.compact ? ' compact' : ''}`}>
      <main className="page" key={route.name + (route.id ?? '') + route.params.toString()}>{page}</main>
      <BottomNav active={route.name} />
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}

export default function App() {
  return (
    <AppStoreProvider>
      <Shell />
    </AppStoreProvider>
  );
}
