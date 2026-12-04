export interface AppVersion {
  version: string;
  date: string; // ISO
  sizeMb: number;
  notes: string;
  /** HTTPS-ссылка на установку/файл. Пусто — файл не подключён. */
  ipaUrl: string;
  /** link — обычная ссылка (App Store, страница); sidestore — передать IPA в SideStore. Пусто = link. */
  installMethod?: 'link' | 'sidestore';
}

export interface Category {
  id: string;
  name: string;
}

export interface AppItem {
  id: string;
  name: string;
  developer: string;
  categoryId: string;
  description: string;
  color: string; // цвет плитки-иконки
  screenshots: string[]; // URL
  featured: boolean;
  addedAt: string; // ISO
  /** versions[0] — самая новая */
  versions: AppVersion[];
}

export type HistoryKind = 'view' | 'open_link' | 'favorite_add' | 'favorite_remove' | 'admin' | 'settings';

export interface HistoryEntry {
  id: string;
  at: string;
  kind: HistoryKind;
  label: string;
  appId?: string;
}

export type DownloadStatus = 'link_opened' | 'sidestore_opened' | 'no_file';

export interface DownloadRecord {
  id: string;
  at: string;
  appId: string;
  appName: string;
  version: string;
  status: DownloadStatus;
}

export type SortKey = 'new' | 'name' | 'size';

export interface Settings {
  sort: SortKey;
  compact: boolean;
}

export interface TgUser {
  id: number;
  firstName: string;
  lastName?: string;
  username?: string;
}
