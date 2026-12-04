import type { AppItem } from '../types';
import { initial } from '../utils/format';

export default function AppIcon({ app, size = 56 }: { app: AppItem; size?: number }) {
  return (
    <div
      className="app-icon"
      style={{ width: size, height: size, background: app.color, fontSize: size * 0.46, borderRadius: size * 0.26 }}
      aria-hidden="true"
    >
      {initial(app.name)}
    </div>
  );
}
