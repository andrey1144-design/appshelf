// Передача IPA в SideStore через его URL-схему: sidestore://install?url=<https-ссылка на .ipa>
// SideStore сам подпишет приложение Apple ID пользователя (бесплатная подпись живёт 7 дней).

export function buildSideStoreInstallUrl(ipaUrl: string): string {
  return `sidestore://install?url=${encodeURIComponent(ipaUrl)}`;
}

/** Открывает нестандартную ссылку (sidestore://…). Успех открытия проверить нельзя. */
export function openCustomScheme(url: string): void {
  window.location.href = url;
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
