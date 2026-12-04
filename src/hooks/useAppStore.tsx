import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import type {
  AppItem,
  AppVersion,
  Category,
  DownloadRecord,
  DownloadStatus,
  HistoryEntry,
  HistoryKind,
  Settings,
} from '../types';
import { SEED_APPS, SEED_CATEGORIES } from '../services/seed';
import { clearAll } from '../utils/storage';
import { uid } from '../utils/format';
import { usePersistentState } from './usePersistentState';

interface Store {
  apps: AppItem[];
  categories: Category[];
  favorites: string[];
  history: HistoryEntry[];
  downloads: DownloadRecord[];
  settings: Settings;
  openCounts: Record<string, number>;
  toast: string | null;
  showToast: (msg: string) => void;
  saveApp: (app: AppItem) => void;
  deleteApp: (id: string) => void;
  saveCategory: (cat: Category) => void;
  /** false — если категория используется приложениями */
  deleteCategory: (id: string) => boolean;
  toggleFavorite: (appId: string) => void;
  logHistory: (kind: HistoryKind, label: string, appId?: string) => void;
  recordDownload: (app: AppItem, version: AppVersion, status: DownloadStatus) => void;
  countOpen: (appId: string) => void;
  clearHistory: () => void;
  clearDownloads: () => void;
  updateSettings: (patch: Partial<Settings>) => void;
  resetLocalData: () => void;
}

const Ctx = createContext<Store | null>(null);

const DEFAULT_SETTINGS: Settings = { sort: 'new', compact: false };

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [apps, setApps] = usePersistentState<AppItem[]>('apps', SEED_APPS);
  const [categories, setCategories] = usePersistentState<Category[]>('categories', SEED_CATEGORIES);
  const [favorites, setFavorites] = usePersistentState<string[]>('favorites', []);
  const [history, setHistory] = usePersistentState<HistoryEntry[]>('history', []);
  const [downloads, setDownloads] = usePersistentState<DownloadRecord[]>('downloads', []);
  const [settings, setSettings] = usePersistentState<Settings>('settings', DEFAULT_SETTINGS);
  const [openCounts, setOpenCounts] = usePersistentState<Record<string, number>>('openCounts', {});
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  const showToast = useCallback((msg: string) => {
    window.clearTimeout(toastTimer.current);
    setToast(msg);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  const logHistory = useCallback(
    (kind: HistoryKind, label: string, appId?: string) => {
      setHistory((h) => [{ id: uid(), at: new Date().toISOString(), kind, label, appId }, ...h].slice(0, 200));
    },
    [setHistory],
  );

  const saveApp = useCallback(
    (app: AppItem) => {
      setApps((list) => (list.some((a) => a.id === app.id) ? list.map((a) => (a.id === app.id ? app : a)) : [app, ...list]));
    },
    [setApps],
  );

  const deleteApp = useCallback(
    (id: string) => {
      setApps((list) => list.filter((a) => a.id !== id));
      setFavorites((f) => f.filter((x) => x !== id));
    },
    [setApps, setFavorites],
  );

  const saveCategory = useCallback(
    (cat: Category) => {
      setCategories((list) => (list.some((c) => c.id === cat.id) ? list.map((c) => (c.id === cat.id ? cat : c)) : [...list, cat]));
    },
    [setCategories],
  );

  const deleteCategory = useCallback(
    (id: string): boolean => {
      if (apps.some((a) => a.categoryId === id)) return false;
      setCategories((list) => list.filter((c) => c.id !== id));
      return true;
    },
    [apps, setCategories],
  );

  const toggleFavorite = useCallback(
    (appId: string) => {
      const app = apps.find((a) => a.id === appId);
      const isFav = favorites.includes(appId);
      setFavorites((f) => (isFav ? f.filter((x) => x !== appId) : [appId, ...f]));
      logHistory(isFav ? 'favorite_remove' : 'favorite_add', `${isFav ? 'Убрано из избранного' : 'Добавлено в избранное'}: ${app?.name ?? appId}`, appId);
    },
    [apps, favorites, setFavorites, logHistory],
  );

  const recordDownload = useCallback(
    (app: AppItem, version: AppVersion, status: DownloadStatus) => {
      setDownloads((d) =>
        [{ id: uid(), at: new Date().toISOString(), appId: app.id, appName: app.name, version: version.version, status }, ...d].slice(0, 200),
      );
    },
    [setDownloads],
  );

  const countOpen = useCallback(
    (appId: string) => setOpenCounts((c) => ({ ...c, [appId]: (c[appId] ?? 0) + 1 })),
    [setOpenCounts],
  );

  const updateSettings = useCallback((patch: Partial<Settings>) => setSettings((s) => ({ ...s, ...patch })), [setSettings]);

  const resetLocalData = useCallback(() => {
    clearAll();
    setApps(SEED_APPS);
    setCategories(SEED_CATEGORIES);
    setFavorites([]);
    setHistory([]);
    setDownloads([]);
    setSettings(DEFAULT_SETTINGS);
    setOpenCounts({});
  }, [setApps, setCategories, setFavorites, setHistory, setDownloads, setSettings, setOpenCounts]);

  const value = useMemo<Store>(
    () => ({
      apps, categories, favorites, history, downloads, settings, openCounts, toast,
      showToast, saveApp, deleteApp, saveCategory, deleteCategory, toggleFavorite, logHistory,
      recordDownload, countOpen,
      clearHistory: () => setHistory([]),
      clearDownloads: () => setDownloads([]),
      updateSettings, resetLocalData,
    }),
    [apps, categories, favorites, history, downloads, settings, openCounts, toast, showToast, saveApp, deleteApp,
      saveCategory, deleteCategory, toggleFavorite, logHistory, recordDownload, countOpen, setHistory, setDownloads,
      updateSettings, resetLocalData],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAppStore(): Store {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAppStore должен вызываться внутри AppStoreProvider');
  return ctx;
}
