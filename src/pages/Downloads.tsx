import { useAppStore } from '../hooks/useAppStore';
import { confirmAction } from '../services/telegram';
import { formatDateTime } from '../utils/format';
import Notice from '../components/Notice';

const STATUS: Record<string, { label: string; cls: string }> = {
  link_opened: { label: 'Ссылка открыта', cls: 'badge' },
  sidestore_opened: { label: 'Передано в SideStore', cls: 'badge' },
  no_file: { label: 'Файл не подключён', cls: 'badge badge-muted' },
};

export default function Downloads() {
  const { downloads, clearDownloads } = useAppStore();

  const clear = async () => {
    if (await confirmAction('Очистить историю загрузок?')) clearDownloads();
  };

  return (
    <>
      <h1 className="page-title">Загрузки</h1>
      <Notice>
        Здесь записываются нажатия «Установить». Статусы «Ссылка открыта» и «Передано в SideStore» значат, что мы открыли ссылку, но сама установка идёт вне AppShelf и мы её не отслеживаем.
      </Notice>

      {downloads.length === 0 ? (
        <p className="empty">Пока пусто. Откройте приложение в каталоге и нажмите «Установить».</p>
      ) : (
        <>
          <ul className="list">
            {downloads.map((d) => {
              const st = STATUS[d.status];
              return (
                <li key={d.id} className="list-item">
                  <a href={`#/app/${d.appId}`} className="list-main">
                    <strong>{d.appName}</strong>
                    <span className="muted">Версия {d.version} · {formatDateTime(d.at)}</span>
                  </a>
                  <span className={st.cls}>{st.label}</span>
                </li>
              );
            })}
          </ul>
          <button type="button" className="btn btn-ghost" onClick={clear}>Очистить историю</button>
        </>
      )}
    </>
  );
}
