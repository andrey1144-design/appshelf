import { useRef, useState } from 'react';
import type { AppItem, AppVersion, Category } from '../types';
import { useAppStore } from '../hooks/useAppStore';
import { uploadIpa } from '../services/api';
import { isAdmin } from '../services/auth';
import { confirmAction } from '../services/telegram';
import { isHttps, uid } from '../utils/format';
import Notice from '../components/Notice';
import AppIcon from '../components/AppIcon';

type Tab = 'apps' | 'categories';

const blankVersion = (): AppVersion => ({
  version: '1.0.0',
  date: new Date().toISOString().slice(0, 10),
  sizeMb: 0,
  notes: '',
  ipaUrl: '',
  installMethod: 'link',
});

const blankApp = (categoryId: string): AppItem => ({
  id: 'app-' + uid(),
  name: '',
  developer: '',
  categoryId,
  description: '',
  color: '#819238',
  screenshots: [],
  featured: false,
  addedAt: new Date().toISOString(),
  versions: [blankVersion()],
});

export default function Admin() {
  const [tab, setTab] = useState<Tab>('apps');
  const [editing, setEditing] = useState<AppItem | null>(null);

  if (!isAdmin()) {
    return (
      <>
        <h1 className="page-title">Админ-панель</h1>
        <Notice tone="warn">Нет доступа. Ваш Telegram ID не указан в VITE_ADMIN_IDS.</Notice>
      </>
    );
  }

  return (
    <>
      <a className="back" href="#/profile">Профиль</a>
      <h1 className="page-title">Админ-панель</h1>
      <Notice>
        Изменения сохраняются только на этом устройстве. Общий каталог для всех появится после подключения Cloudflare D1. Защита доступа пока работает только на клиенте.
      </Notice>

      {editing ? (
        <AppForm initial={editing} onClose={() => setEditing(null)} />
      ) : (
        <>
          <div className="chips" role="tablist">
            <button type="button" role="tab" aria-selected={tab === 'apps'} className={`chip${tab === 'apps' ? ' on' : ''}`} onClick={() => setTab('apps')}>Приложения</button>
            <button type="button" role="tab" aria-selected={tab === 'categories'} className={`chip${tab === 'categories' ? ' on' : ''}`} onClick={() => setTab('categories')}>Категории</button>
          </div>
          {tab === 'apps' ? <AppsTab onEdit={setEditing} /> : <CategoriesTab />}
        </>
      )}
    </>
  );
}

function AppsTab({ onEdit }: { onEdit: (a: AppItem) => void }) {
  const { apps, categories, deleteApp, logHistory, showToast } = useAppStore();

  const remove = async (a: AppItem) => {
    if (await confirmAction(`Удалить «${a.name}»?`)) {
      deleteApp(a.id);
      logHistory('admin', `Удалено приложение: ${a.name}`);
      showToast('Приложение удалено');
    }
  };

  return (
    <>
      <button type="button" className="btn btn-primary" onClick={() => onEdit(blankApp(categories[0]?.id ?? ''))} disabled={categories.length === 0}>
        Добавить приложение
      </button>
      {categories.length === 0 && <p className="hint">Сначала создайте хотя бы одну категорию.</p>}
      <ul className="list">
        {apps.map((a) => (
          <li key={a.id} className="list-item">
            <span className="admin-app"><AppIcon app={a} size={36} /><strong>{a.name || 'Без названия'}</strong></span>
            <span className="btn-row">
              <button type="button" className="btn btn-small" onClick={() => onEdit(a)}>Изменить</button>
              <button type="button" className="btn btn-small btn-danger" onClick={() => remove(a)}>Удалить</button>
            </span>
          </li>
        ))}
      </ul>
      {apps.length === 0 && <p className="empty">Приложений нет.</p>}
    </>
  );
}

function CategoriesTab() {
  const { categories, apps, saveCategory, deleteCategory, logHistory, showToast } = useAppStore();
  const [name, setName] = useState('');

  const add = () => {
    const n = name.trim();
    if (!n) return showToast('Введите название категории');
    saveCategory({ id: 'c-' + uid(), name: n });
    logHistory('admin', `Добавлена категория: ${n}`);
    setName('');
  };

  const remove = async (c: Category) => {
    const used = apps.filter((a) => a.categoryId === c.id).length;
    if (used > 0) return showToast(`Нельзя удалить: в категории приложений — ${used}`);
    if (await confirmAction(`Удалить категорию «${c.name}»?`)) {
      deleteCategory(c.id);
      logHistory('admin', `Удалена категория: ${c.name}`);
    }
  };

  return (
    <>
      <div className="inline-form">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Новая категория" aria-label="Название новой категории" />
        <button type="button" className="btn btn-primary" onClick={add}>Добавить</button>
      </div>
      <ul className="list">
        {categories.map((c) => (
          <li key={c.id} className="list-item">
            <input
              className="plain-input"
              value={c.name}
              onChange={(e) => saveCategory({ ...c, name: e.target.value })}
              aria-label={`Название категории ${c.name}`}
            />
            <button type="button" className="btn btn-small btn-danger" onClick={() => remove(c)}>Удалить</button>
          </li>
        ))}
      </ul>
    </>
  );
}

function AppForm({ initial, onClose }: { initial: AppItem; onClose: () => void }) {
  const { categories, saveApp, logHistory, showToast } = useAppStore();
  const [d, setD] = useState<AppItem>(initial);
  const [shots, setShots] = useState(initial.screenshots.join('\n'));
  const [errors, setErrors] = useState<string[]>([]);
  const [uploadMsg, setUploadMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const uploadIndex = useRef(0);

  const patch = (p: Partial<AppItem>) => setD((x) => ({ ...x, ...p }));
  const patchVersion = (i: number, p: Partial<AppVersion>) =>
    setD((x) => ({ ...x, versions: x.versions.map((v, idx) => (idx === i ? { ...v, ...p } : v)) }));

  const pickIpa = (i: number) => {
    uploadIndex.current = i;
    fileRef.current?.click();
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    patchVersion(uploadIndex.current, { sizeMb: Math.round((file.size / 1048576) * 10) / 10 });
    const res = await uploadIpa(file);
    setUploadMsg(
      res.ok
        ? `Файл загружен: ${res.data.key}`
        : `Размер взят из файла, но сам файл НЕ загружен. ${res.error} Пока вставьте HTTPS-ссылку вручную.`,
    );
    if (fileRef.current) fileRef.current.value = '';
  };

  const submit = () => {
    const screenshots = shots.split('\n').map((s) => s.trim()).filter(Boolean);
    const errs: string[] = [];
    if (!d.name.trim()) errs.push('Укажите название.');
    if (!d.developer.trim()) errs.push('Укажите разработчика.');
    if (!d.categoryId) errs.push('Выберите категорию.');
    if (d.versions.length === 0) errs.push('Нужна хотя бы одна версия.');
    d.versions.forEach((v, i) => {
      if (!v.version.trim()) errs.push(`Версия ${i + 1}: укажите номер.`);
      if (v.ipaUrl && !isHttps(v.ipaUrl)) errs.push(`Версия ${v.version || i + 1}: ссылка должна начинаться с https://`);
      if (v.installMethod === 'sidestore' && !v.ipaUrl) errs.push(`Версия ${v.version || i + 1}: для SideStore нужна ссылка на .ipa.`);
    });
    screenshots.forEach((s) => {
      if (!isHttps(s)) errs.push(`Скриншот «${s.slice(0, 30)}…»: нужна ссылка https://`);
    });
    setErrors(errs);
    if (errs.length > 0) return;
    saveApp({ ...d, name: d.name.trim(), developer: d.developer.trim(), screenshots });
    logHistory('admin', `Сохранено приложение: ${d.name.trim()}`, d.id);
    showToast('Приложение сохранено');
    onClose();
  };

  return (
    <section className="card form">
      <h2 className="h2 flush">{initial.name ? 'Редактирование' : 'Новое приложение'}</h2>
      {errors.length > 0 && (
        <Notice tone="error">
          {errors.map((e) => (<div key={e}>{e}</div>))}
        </Notice>
      )}

      <label className="field"><span>Название</span><input value={d.name} onChange={(e) => patch({ name: e.target.value })} /></label>
      <label className="field"><span>Разработчик</span><input value={d.developer} onChange={(e) => patch({ developer: e.target.value })} /></label>
      <label className="field">
        <span>Категория</span>
        <select value={d.categoryId} onChange={(e) => patch({ categoryId: e.target.value })}>
          {categories.map((c) => (<option key={c.id} value={c.id}>{c.name}</option>))}
        </select>
      </label>
      <label className="field"><span>Описание</span><textarea rows={4} value={d.description} onChange={(e) => patch({ description: e.target.value })} /></label>
      <label className="field"><span>Цвет иконки</span><input type="color" value={d.color} onChange={(e) => patch({ color: e.target.value })} /></label>
      <label className="field"><span>Скриншоты (по ссылке https на строку)</span><textarea rows={3} value={shots} onChange={(e) => setShots(e.target.value)} /></label>
      <label className="check"><input type="checkbox" checked={d.featured} onChange={(e) => patch({ featured: e.target.checked })} /><span>Показывать в баннерах на главной</span></label>

      <h3 className="h3">Версии (первая — самая новая)</h3>
      <input ref={fileRef} type="file" accept=".ipa" hidden onChange={(e) => onFile(e.target.files?.[0])} />
      {uploadMsg && <Notice tone="warn">{uploadMsg}</Notice>}
      {d.versions.map((v, i) => (
        <div key={i} className="version-edit">
          <div className="two">
            <label className="field"><span>Версия</span><input value={v.version} onChange={(e) => patchVersion(i, { version: e.target.value })} /></label>
            <label className="field"><span>Размер, МБ</span><input type="number" min={0} step="0.1" value={v.sizeMb} onChange={(e) => patchVersion(i, { sizeMb: Number(e.target.value) || 0 })} /></label>
          </div>
          <label className="field"><span>Дата</span><input type="date" value={v.date} onChange={(e) => patchVersion(i, { date: e.target.value })} /></label>
          <label className="field"><span>Что нового</span><input value={v.notes} onChange={(e) => patchVersion(i, { notes: e.target.value })} /></label>
          <label className="field">
            <span>Способ установки</span>
            <select value={v.installMethod ?? 'link'} onChange={(e) => patchVersion(i, { installMethod: e.target.value as 'link' | 'sidestore' })}>
              <option value="link">Обычная ссылка (App Store или страница)</option>
              <option value="sidestore">Через SideStore (прямая ссылка на .ipa)</option>
            </select>
          </label>
          <label className="field"><span>Ссылка на установку (https)</span><input value={v.ipaUrl} onChange={(e) => patchVersion(i, { ipaUrl: e.target.value })} placeholder="https://…" inputMode="url" /></label>
          <div className="btn-row">
            <button type="button" className="btn btn-small" onClick={() => pickIpa(i)}>Выбрать IPA (загрузка не подключена)</button>
            {d.versions.length > 1 && (
              <button type="button" className="btn btn-small btn-danger" onClick={() => patch({ versions: d.versions.filter((_, idx) => idx !== i) })}>Удалить версию</button>
            )}
          </div>
        </div>
      ))}
      <button type="button" className="btn btn-ghost" onClick={() => patch({ versions: [{ ...blankVersion(), version: '' }, ...d.versions] })}>Добавить новую версию</button>

      <div className="btn-row sticky-actions">
        <button type="button" className="btn btn-primary" onClick={submit}>Сохранить</button>
        <button type="button" className="btn btn-ghost" onClick={onClose}>Отмена</button>
      </div>
    </section>
  );
}
