import type { SortKey } from '../types';
import { useAppStore } from '../hooks/useAppStore';
import { isAdmin } from '../services/auth';
import { SUPPORT_URL, isBackendConnected } from '../services/api';
import { confirmAction, getTgUser, isInTelegram, openExternal } from '../services/telegram';
import { formatDateTime } from '../utils/format';
import Notice from '../components/Notice';

export default function Profile() {
  const { history, settings, updateSettings, clearHistory, resetLocalData, showToast } = useAppStore();
  const user = getTgUser();

  const reset = async () => {
    if (await confirmAction('Удалить все локальные данные (избранное, историю, свои приложения)?')) {
      resetLocalData();
      showToast('Локальные данные удалены');
    }
  };

  return (
    <>
      <h1 className="page-title">Профиль</h1>

      <section className="card">
        {user ? (
          <>
            <strong className="big">{user.firstName} {user.lastName ?? ''}</strong>
            <p className="muted">{user.username ? `@${user.username}` : 'Без username'} · ID {user.id}</p>
          </>
        ) : (
          <Notice tone="warn">
            {isInTelegram() ? 'Telegram не передал данные пользователя.' : 'Приложение открыто вне Telegram — данные профиля недоступны.'}
          </Notice>
        )}
        <p className="muted">Сервер: {isBackendConnected ? 'адрес указан, функции пока не реализованы' : 'не подключён (всё хранится на этом устройстве)'}</p>
      </section>

      <h2 className="h2">Настройки</h2>
      <section className="card form">
        <label className="select">
          <span>Сортировка в каталоге по умолчанию</span>
          <select value={settings.sort} onChange={(e) => updateSettings({ sort: e.target.value as SortKey })}>
            <option value="new">Сначала новые</option>
            <option value="name">По названию</option>
            <option value="size">По размеру</option>
          </select>
        </label>
        <label className="check">
          <input type="checkbox" checked={settings.compact} onChange={(e) => updateSettings({ compact: e.target.checked })} />
          <span>Компактный вид списков</span>
        </label>
      </section>

      <h2 className="h2">История действий</h2>
      {history.length === 0 ? (
        <p className="muted">Действий пока нет.</p>
      ) : (
        <>
          <ul className="list">
            {history.slice(0, 30).map((h) => (
              <li key={h.id} className="list-item">
                <span>{h.label}</span>
                <span className="muted">{formatDateTime(h.at)}</span>
              </li>
            ))}
          </ul>
          <button type="button" className="btn btn-ghost" onClick={clearHistory}>Очистить историю</button>
        </>
      )}

      <h2 className="h2">Поддержка</h2>
      <section className="card">
        {SUPPORT_URL ? (
          <button type="button" className="btn btn-primary" onClick={() => openExternal(SUPPORT_URL)}>Написать в поддержку</button>
        ) : (
          <Notice>Контакт поддержки не настроен. Укажите VITE_SUPPORT_URL при сборке.</Notice>
        )}
      </section>

      <h2 className="h2">Управление</h2>
      <section className="card form">
        {isAdmin() ? (
          <a className="btn btn-ghost" href="#/admin">Админ-панель</a>
        ) : (
          <p className="muted">Админ-панель доступна только администраторам.</p>
        )}
        <button type="button" className="btn btn-danger" onClick={reset}>Удалить локальные данные</button>
      </section>
    </>
  );
}
