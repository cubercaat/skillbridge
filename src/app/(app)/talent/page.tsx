import { Users } from 'lucide-react';
import { Top, DemoBanner } from '@/components/shell';
import { TalentCard } from '@/components/discover';
import { Filters } from '@/components/filters';
import { Pager } from '@/components/pager';
import { Empty, LinkButton } from '@/components/ui';
import { searchTalent, PAGE_SIZE } from '@/lib/data';
import { getDict } from '@/lib/i18n/server';

export const metadata = { title: 'Find Talent' };
type SP = { q?: string; country?: string; avail?: string; maxRate?: string; minRating?: string; page?: string };
export default async function TalentPage({ searchParams }: { searchParams: SP }) {
  const t = getDict();
  const page = Number(searchParams.page ?? 1) || 1;
  const { items, total } = await searchTalent({ ...searchParams, page });
  return (
    <>
      <Top title={t.findTalent} icon={<Users className="h-7 w-7" strokeWidth={1.8} />} />
      <DemoBanner />
      <div className="mb-5 rounded-card border border-line bg-white p-3">
        <Filters defs={[
          { name: 'q', label: t.skills, type: 'text', placeholder: t.skillOrName },
          { name: 'country', label: t.country, type: 'text', placeholder: t.country },
          { name: 'avail', label: t.availability, options: [{ value: 'available', label: t.av_available }, { value: 'limited', label: t.av_limited }] },
          { name: 'maxRate', label: t.maxRate, options: ['25', '50', '75', '100'].map((v) => ({ value: v, label: `≤ $${v}/hr` })) },
          { name: 'minRating', label: t.rating, options: ['4.5', '4.8', '4.9'].map((v) => ({ value: v, label: `${v}+ ★` })) },
        ]} />
      </div>
      <p className="mb-3 px-1 text-[13px] text-mute">{total} {t.results}</p>
      {items.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{items.map((p) => <TalentCard key={p.user_id} p={p} t={t} />)}</div>
        : <Empty title={t.noResults} action={<LinkButton href="/talent" variant="outline">{t.clearFilters}</LinkButton>} />}
      <Pager page={page} total={total} size={PAGE_SIZE} base="/talent" params={searchParams} />
    </>
  );
}
