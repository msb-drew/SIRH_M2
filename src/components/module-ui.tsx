import Link from 'next/link';
import type { ReactNode } from 'react';

export function viewHref(path: string, values: Record<string, string | undefined> = {}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) if (value) params.set(key, value);
  return path + (params.size ? '?' + params.toString() : '');
}

export function ViewTabs({ path, views, selected, params }: {
  path: string;
  views: ReadonlyArray<readonly [string, string]>;
  selected: string;
  params?: Record<string, string | undefined>;
}) {
  return <nav className="view-tabs" aria-label="Vues du module">
    {views.map(([value, label]) => <Link key={value} href={viewHref(path, { ...params, vue: value })}
      aria-current={selected === value ? 'page' : undefined}>{label}</Link>)}
  </nav>;
}

export function Avatar({ first, last, large = false }: { first?: string; last?: string; large?: boolean }) {
  return <span className={'avatar' + (large ? ' large' : '')} aria-hidden="true">
    {[first, last].map(value => value?.trim().at(0)).filter(Boolean).join('').toLocaleUpperCase('fr-FR') || '·'}
  </span>;
}

export function Choices({ label, name, options, value, all = 'Tous' }: {
  label: string;
  name: string;
  options: ReadonlyArray<string | { value: string; label: string }>;
  value?: string;
  all?: string;
}) {
  return <label>{label}<select name={name} defaultValue={value ?? ''}><option value="">{all}</option>
    {options.map(option => typeof option === 'string' ? <option key={option}>{option}</option> :
      <option key={option.value} value={option.value}>{option.label}</option>)}
  </select></label>;
}

export function Intro({ heading, children, icon }: { heading: string; children: ReactNode; icon?: ReactNode }) {
  return <section className="module-intro">
    <div><h2>{heading}</h2><p>{children}</p></div>
    {icon && <div className="module-intro-art" aria-hidden="true">{icon}</div>}
  </section>;
}

export function Progress({ value, total, label }: { value: number; total: number; label: string }) {
  const percent = total ? Math.round(100 * value / total) : 0;
  return <div className="progress-item"><span>{label}</span>
    <progress value={value} max={total || 1} aria-label={label} /><strong>{total ? percent + ' %' : 'En attente'}</strong>
  </div>;
}
