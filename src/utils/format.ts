export const uid = (): string => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

export function formatSize(mb: number): string {
  if (!mb || mb <= 0) return '— МБ';
  if (mb >= 1024) return `${(mb / 1024).toFixed(1)} ГБ`;
  return `${mb.toFixed(mb < 10 ? 1 : 0)} МБ`;
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

export const initial = (name: string): string => (name.trim()[0] ?? '?').toUpperCase();

export function firstSentence(text: string): string {
  const m = text.match(/^.*?[.!?](\s|$)/);
  return (m ? m[0] : text).trim();
}

export const isHttps = (url: string): boolean => /^https:\/\/\S+$/i.test(url);
