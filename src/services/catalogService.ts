import type { AppItem, SortKey } from '../types';

export const latest = (a: AppItem) => a.versions[0];
export const hasFile = (a: AppItem): boolean => Boolean(a.versions[0]?.ipaUrl);

export interface Filter {
  query: string;
  categoryId: string; // '' — все
  onlyWithFile: boolean;
}

export function filterApps(apps: AppItem[], f: Filter): AppItem[] {
  const q = f.query.trim().toLowerCase();
  return apps.filter((a) => {
    if (f.categoryId && a.categoryId !== f.categoryId) return false;
    if (f.onlyWithFile && !hasFile(a)) return false;
    if (!q) return true;
    return (
      a.name.toLowerCase().includes(q) ||
      a.developer.toLowerCase().includes(q) ||
      a.description.toLowerCase().includes(q)
    );
  });
}

export function sortApps(apps: AppItem[], key: SortKey): AppItem[] {
  const copy = [...apps];
  switch (key) {
    case 'name':
      return copy.sort((a, b) => a.name.localeCompare(b.name, 'ru'));
    case 'size':
      return copy.sort((a, b) => (latest(b)?.sizeMb ?? 0) - (latest(a)?.sizeMb ?? 0));
    default:
      return copy.sort((a, b) => b.addedAt.localeCompare(a.addedAt));
  }
}

/** Популярные = чаще открываемые на этом устройстве; при равенстве — избранные магазином. */
export function popularApps(apps: AppItem[], openCounts: Record<string, number>): AppItem[] {
  return [...apps].sort(
    (a, b) => (openCounts[b.id] ?? 0) - (openCounts[a.id] ?? 0) || Number(b.featured) - Number(a.featured),
  );
}

/** Рекомендации = из категорий ваших избранных, которых ещё нет в избранном. */
export function recommendedApps(apps: AppItem[], favorites: string[]): AppItem[] {
  const favCats = new Set(apps.filter((a) => favorites.includes(a.id)).map((a) => a.categoryId));
  const rest = apps.filter((a) => !favorites.includes(a.id));
  const inCats = rest.filter((a) => favCats.has(a.categoryId));
  return inCats.length > 0 ? inCats : rest;
}
