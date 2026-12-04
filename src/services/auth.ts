import { getTgUser, isInTelegram } from './telegram';

const ADMIN_IDS = (import.meta.env.VITE_ADMIN_IDS ?? '')
  .split(',')
  .map((s) => Number(s.trim()))
  .filter((n) => Number.isFinite(n) && n > 0);

/**
 * ВНИМАНИЕ: это только скрытие кнопки на клиенте, а не защита.
 * Вне Telegram (режим разработки) админка открыта.
 * Реальная защита появится вместе с Cloudflare Worker, который проверяет initData.
 */
export function isAdmin(): boolean {
  if (!isInTelegram()) return true;
  const user = getTgUser();
  return Boolean(user && ADMIN_IDS.includes(user.id));
}
