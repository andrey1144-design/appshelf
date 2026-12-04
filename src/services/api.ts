// Слой для будущего подключения Cloudflare Workers / D1 / R2 / Queues.
// Пока сервер не подключён: функции честно возвращают ошибку и ничего не имитируют.

export const API_BASE: string = import.meta.env.VITE_API_BASE_URL ?? '';
export const isBackendConnected = API_BASE.length > 0;

export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: string };

const NOT_CONNECTED = 'Сервер не подключён. После создания Cloudflare Worker укажите VITE_API_BASE_URL.';

/** Будущая загрузка IPA в Cloudflare R2. */
export async function uploadIpa(_file: File): Promise<ApiResult<{ key: string }>> {
  return {
    ok: false,
    error: isBackendConnected ? 'Загрузка IPA в R2 пока не реализована в этой версии.' : NOT_CONNECTED,
  };
}

/** Будущая синхронизация каталога с Cloudflare D1. */
export async function syncCatalog(): Promise<ApiResult<null>> {
  return { ok: false, error: isBackendConnected ? 'Синхронизация каталога пока не реализована.' : NOT_CONNECTED };
}

export const SUPPORT_URL: string = import.meta.env.VITE_SUPPORT_URL ?? '';
