import Link from 'next/link';
import { btn } from './ui';
export function Pager({ page, total, size, base, params }: { page: number; total: number; size: number; base: string; params: Record<string, string | undefined> }) {
  const pages = Math.ceil(total / size);
  if (pages <= 1) return null;
  const href = (p: number) => { const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v) as [string, string][]); q.set('page', String(p)); return `${base}?${q}`; };
  return (
    <nav aria-label="Pagination" className="mt-6 flex items-center justify-center gap-2">
      {page > 1 && <Link className={btn('outline', 'sm')} href={href(page - 1)}>Previous</Link>}
      <span className="px-3 text-sm text-mute">{page} / {pages}</span>
      {page < pages && <Link className={btn('outline', 'sm')} href={href(page + 1)}>Next</Link>}
    </nav>
  );
}
