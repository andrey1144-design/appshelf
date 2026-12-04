import { useEffect, useRef } from 'react';
import type { AppVersion } from '../types';
import { useAppStore } from '../hooks/useAppStore';
import { navigate } from '../hooks/useHashRoute';
import { hasFile, latest } from '../services/catalogService';
import { haptic, openExternal } from '../services/telegram';
import { buildSideStoreInstallUrl, copyText, openCustomScheme } from '../services/sidestore';
import { formatDate, formatSize, isHttps } from '../utils/format';
import AppIcon from '../components/AppIcon';
import { BackIcon, HeartIcon } from '../components/Icons';
import Notice from '../components/Notice';

export default function AppDetail({ id }: { id?: string }) {
  const { apps, categories, favorites, toggleFavorite, logHistory, countOpen, recordDownload, showToast } = useAppStore();
  const app = apps.find((a) => a.id === id);
  const logged = useRef<string | null>(null);

  useEffect(() => {
    if (app && logged.current !== app.id) {
      logged.current = app.id;
      countOpen(app.id);
      logHistory('view', `Просмотр: ${app.name}`, app.id);
    }
  }, [app, countOpen, logHistory]);

  if (!app) {
    return (
      <>
        <button type="button" className="back" onClick={() => navigate('/catalog')}><BackIcon /> Каталог</button>
        <Notice tone="warn">Такого приложения нет в каталоге. Возможно, его удалили.</Notice>
      </>
    );
  }

  const v = latest(app);
  const cat = categories.find((c) => c.id === app.categoryId)?.name ?? 'Без категории';
  const isFav = favorites.includes(app.id);
  const viaSideStore = v?.installMethod === 'sidestore';
  const labelFor = (ver: AppVersion) =>
    !ver.ipaUrl ? 'Файл не подключён' : ver.installMethod === 'sidestore' ? 'Открыть в SideStore' : 'Установить';

  const copyIpa = async () => {
    if (!v?.ipaUrl) return;
    showToast((await copyText(v.ipaUrl)) ? 'Ссылка на IPA скопирована' : 'Не удалось скопировать ссылку');
  };

  const install = (version: AppVersion) => {
    if (!version.ipaUrl) {
      recordDownload(app, version, 'no_file');
      haptic('error');
      showToast('Файл для этой версии не добавлен. Его добавляет администратор.');
      return;
    }
    if (!isHttps(version.ipaUrl)) {
      showToast('Ссылка должна начинаться с https://');
      return;
    }
    if (version.installMethod === 'sidestore') {
      openCustomScheme(buildSideStoreInstallUrl(version.ipaUrl));
      recordDownload(app, version, 'sidestore_opened');
      logHistory('open_link', `Передано в SideStore: ${app.name} ${version.version}`, app.id);
      haptic('success');
      return;
    }
    openExternal(version.ipaUrl);
    recordDownload(app, version, 'link_opened');
    logHistory('open_link', `Открыта ссылка: ${app.name} ${version.version}`, app.id);
    haptic('success');
  };

  return (
    <>
      <button type="button" className="back" onClick={() => (window.history.length > 1 ? window.history.back() : navigate('/catalog'))}>
        <BackIcon /> Назад
      </button>

      <div className="detail-head">
        <AppIcon app={app} size={84} />
        <div className="detail-title">
          <h1>{app.name}</h1>
          <p>{app.developer}</p>
          <p className="muted">{cat}</p>
        </div>
      </div>

      <dl className="facts">
        <div><dt>Версия</dt><dd>{v?.version ?? '—'}</dd></div>
        <div><dt>Размер</dt><dd>{formatSize(v?.sizeMb ?? 0)}</dd></div>
        <div><dt>Обновлено</dt><dd>{v ? formatDate(v.date) : '—'}</dd></div>
      </dl>

      <div className="actions">
        <button type="button" className={`btn btn-primary${hasFile(app) ? '' : ' btn-off'}`} onClick={() => v && install(v)}>
          {v ? labelFor(v) : 'Файл не подключён'}
        </button>
        <button type="button" className={`btn btn-ghost${isFav ? ' on' : ''}`} onClick={() => toggleFavorite(app.id)} aria-pressed={isFav}>
          <HeartIcon filled={isFav} /> {isFav ? 'В избранном' : 'В избранное'}
        </button>
      </div>
      {hasFile(app) && !viaSideStore && (
        <p className="hint">Кнопка открывает ссылку, которую добавил администратор. AppShelf сам не подписывает и не устанавливает IPA.</p>
      )}
      {hasFile(app) && viaSideStore && (
        <div className="notice">
          Нужен установленный SideStore: он сам подпишет приложение вашим Apple ID, подпись действует 7 дней. Если SideStore не открылся, скопируйте ссылку и добавьте файл в SideStore вручную (кнопка «+»).
          <div className="btn-row" style={{ marginTop: 8 }}>
            <button type="button" className="btn btn-small" onClick={copyIpa}>Скопировать ссылку на IPA</button>
          </div>
        </div>
      )}

      <h2 className="h2">Описание</h2>
      <p className="prose">{app.description}</p>

      <h2 className="h2">Скриншоты</h2>
      {app.screenshots.length === 0 ? (
        <p className="muted">Скриншоты ещё не добавлены.</p>
      ) : (
        <div className="shots">
          {app.screenshots.map((s) => (
            <img key={s} src={s} alt={`Скриншот ${app.name}`} loading="lazy" />
          ))}
        </div>
      )}

      <h2 className="h2">История версий</h2>
      <ul className="versions">
        {app.versions.map((ver, i) => (
          <li key={ver.version + ver.date}>
            <div className="ver-top">
              <strong>{ver.version}</strong>
              {i === 0 && <span className="badge">последняя</span>}
              <span className="muted ver-date">{formatDate(ver.date)} · {formatSize(ver.sizeMb)}</span>
            </div>
            {ver.notes && <p className="prose">{ver.notes}</p>}
            <button type="button" className="btn btn-small" onClick={() => install(ver)} disabled={false}>
              {ver.ipaUrl ? `${labelFor(ver)}: ${ver.version}` : 'Файл не подключён'}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
