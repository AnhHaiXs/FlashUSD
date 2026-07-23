import type { ReactNode } from 'react';

export function Card(props: { title?: string; children: ReactNode; className?: string }): ReactNode {
  return (
    <section className={`rounded-2xl border border-border bg-surface p-5 shadow-soft ${props.className ?? ''}`}>
      {props.title ? <h3 className="mb-4 text-lg font-semibold text-textPrimary">{props.title}</h3> : null}
      {props.children}
    </section>
  );
}
