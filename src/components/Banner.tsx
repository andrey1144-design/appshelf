import type { AppItem } from '../types';
import { firstSentence } from '../utils/format';
import AppIcon from './AppIcon';

export default function Banners({ apps }: { apps: AppItem[] }) {
  if (apps.length === 0) return null;
  return (
    <div className="banners" aria-label="Подборка">
      {apps.map((a) => (
        <a key={a.id} className="banner" href={`#/app/${a.id}`} style={{ background: a.color }}>
          <span className="banner-text">
            <strong>{a.name}</strong>
            <span>{firstSentence(a.description.replace(/^Демо-запись\.\s*/, ''))}</span>
          </span>
          <AppIcon app={a} size={64} />
        </a>
      ))}
    </div>
  );
}
