'use client';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { useTransition } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { Select, Input } from './ui';
import { useI18n } from '@/lib/i18n/client';

export type FilterDef = { name: string; label: string; options?: { value: string; label: string }[]; type?: 'select' | 'number' | 'text'; placeholder?: string };

/** URL-driven filters: every change rewrites the query string and the server re-queries the database. */
export function Filters({ defs }: { defs: FilterDef[] }) {
  const { t } = useI18n();
  const router = useRouter(); const path = usePathname(); const sp = useSearchParams();
  const [pending, start] = useTransition();
  const set = (k: string, v: string) => {
    const n = new URLSearchParams(sp.toString());
    v ? n.set(k, v) : n.delete(k); n.delete('page');
    start(() => router.push(`${path}?${n.toString()}`, { scroll: false }));
  };
  const active = defs.some((d) => sp.get(d.name));
  return (
    <div className="flex flex-wrap items-center gap-2.5" aria-busy={pending}>
      <span className="hidden items-center gap-2 pr-1 text-sm text-mute sm:flex"><SlidersHorizontal className="h-4 w-4" /></span>
      {defs.map((d) => d.type === 'number' || d.type === 'text' ? (
        <Input key={d.name} aria-label={d.label} type={d.type} placeholder={d.placeholder ?? d.label} defaultValue={sp.get(d.name) ?? ''} className="!h-10 w-[150px] text-sm"
          onKeyDown={(e) => e.key === 'Enter' && set(d.name, (e.target as HTMLInputElement).value)} onBlur={(e) => e.target.value !== (sp.get(d.name) ?? '') && set(d.name, e.target.value)} />
      ) : (
        <Select key={d.name} aria-label={d.label} value={sp.get(d.name) ?? ''} onChange={(e) => set(d.name, e.target.value)} className="!h-10 w-auto min-w-[140px] text-sm">
          <option value="">{d.label}</option>{d.options!.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </Select>
      ))}
      {active && <button onClick={() => start(() => router.push(path))} className="h-10 px-2 text-sm font-medium text-brand hover:underline">{t.clear}</button>}
      {pending && <span className="h-4 w-4 animate-spin rounded-full border-2 border-brand border-r-transparent" aria-label={t.loading} />}
    </div>
  );
}
