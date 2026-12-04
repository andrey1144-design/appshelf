import WebApp from '@twa-dev/sdk';
import type { TgUser } from '../types';

export function initTelegram(): void {
  try {
    WebApp.ready();
    WebApp.expand();
    WebApp.setHeaderColor('#F5ECC2');
    WebApp.setBackgroundColor('#F5ECC2');
  } catch {
    /* открыто не в Telegram — это нормально при разработке */
  }
}

export function isInTelegram(): boolean {
  return Boolean(WebApp.initData);
}

export function getTgUser(): TgUser | null {
  const u = WebApp.initDataUnsafe?.user;
  if (!u) return null;
  return { id: u.id, firstName: u.first_name, lastName: u.last_name, username: u.username };
}

export function openExternal(url: string): void {
  try {
    if (isInTelegram()) {
      WebApp.openLink(url);
      return;
    }
  } catch {
    /* падаем на window.open */
  }
  window.open(url, '_blank', 'noopener');
}

export function haptic(kind: 'light' | 'success' | 'error'): void {
  try {
    if (kind === 'light') WebApp.HapticFeedback.impactOccurred('light');
    else WebApp.HapticFeedback.notificationOccurred(kind);
  } catch {
    /* ignore */
  }
}

let currentBack: (() => void) | null = null;

export function bindBackButton(handler: (() => void) | null): void {
  try {
    if (!isInTelegram()) return;
    if (currentBack) WebApp.BackButton.offClick(currentBack);
    currentBack = handler;
    if (handler) {
      WebApp.BackButton.onClick(handler);
      WebApp.BackButton.show();
    } else {
      WebApp.BackButton.hide();
    }
  } catch {
    /* ignore */
  }
}

export function confirmAction(message: string): Promise<boolean> {
  return new Promise((resolve) => {
    try {
      if (isInTelegram()) {
        WebApp.showConfirm(message, (ok: boolean) => resolve(ok));
        return;
      }
    } catch {
      /* падаем на window.confirm */
    }
    resolve(window.confirm(message));
  });
}
