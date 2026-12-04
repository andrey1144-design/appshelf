import type { ReactNode } from 'react';

export function Section({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="section">
      <div className="section-head">
        <h2>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

/** Горизонтальная полка: плитки стоят на графитовой линии. */
export function Shelf({ children }: { children: ReactNode }) {
  return <div className="shelf">{children}</div>;
}
