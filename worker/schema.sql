-- Схема Cloudflare D1 для будущего подключения (соответствует src/types).
CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS apps (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  developer TEXT NOT NULL,
  category_id TEXT NOT NULL REFERENCES categories(id),
  description TEXT NOT NULL DEFAULT '',
  color TEXT NOT NULL DEFAULT '#819238',
  screenshots TEXT NOT NULL DEFAULT '[]', -- JSON-массив ссылок
  featured INTEGER NOT NULL DEFAULT 0,
  added_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS versions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  app_id TEXT NOT NULL REFERENCES apps(id) ON DELETE CASCADE,
  version TEXT NOT NULL,
  date TEXT NOT NULL,
  size_mb REAL NOT NULL DEFAULT 0,
  notes TEXT NOT NULL DEFAULT '',
  ipa_key TEXT -- ключ файла в R2
);

CREATE TABLE IF NOT EXISTS downloads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tg_user_id INTEGER NOT NULL,
  app_id TEXT NOT NULL,
  version TEXT NOT NULL,
  at TEXT NOT NULL
);
