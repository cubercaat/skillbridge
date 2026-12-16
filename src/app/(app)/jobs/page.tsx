import { Briefcase } from 'lucide-react';
import { Top, DemoBanner } from '@/components/shell';
import { JobCard, catName } from '@/components/discover';
import { Filters } from '@/components/filters';
import { Pager } from '@/components/pager';
import { Empty, LinkButton } from '@/components/ui';
import { getCategories, searchJobs, PAGE_SIZE } from '@/lib/data';
import { getDict, getLang } from '@/lib/i18n/server';

export const metadata = { title: 'Find Jobs' };
type SP = { q?: string; cat?: string; level?: string; type?: string; sort?: string; page?: string };

export default async function JobsPage({ searchParams }: { searchParams: SP }) {
  const t = getDict(), lang = getLang();
  const page = Number(searchParams.page ?? 1) || 1;
  const [cats, { items, total }] = await Promise.all([getCategories(), searchJobs({ ...searchParams, page })]);
  return (
    <>
      <Top title={t.jobsTitle} icon={<Briefcase className="h-7 w-7" strokeWidth={1.8} />} />
      <DemoBanner />
      <p className="-mt-2 mb-5 text-[15px] text-mute md:-mt-4">{t.jobsSub}</p>
      <div className="mb-5 rounded-card border border-line bg-white p-3">
        <Filters defs={[
          { name: 'q', label: t.search, type: 'text', placeholder: t.search + '…' },
          { name: 'cat', label: t.allCategories, options: cats.map((c) => ({ value: String(c.id), label: catName(c, lang) })) },
          { name: 'level', label: t.anyLevel, options: [{ value: 'entry', label: 'Entry' }, { value: 'intermediate', label: 'Intermediate' }, { value: 'expert', label: 'Expert' }] },
          { name: 'type', label: t.payType, options: [{ value: 'fixed', label: t.fixed }, { value: 'hourly', label: t.hourly }] },
          { name: 'sort', label: t.sortNewest, options: [{ value: 'budget', label: t.sortBudget }] },
        ]} />
      </div>
      <p className="mb-3 px-1 text-[13px] text-mute">{total} {t.results}</p>
      {items.length ? <div className="grid gap-4">{items.map((j) => <JobCard key={j.id} job={j} t={t} />)}</div>
        : <Empty title={t.noResults} action={<LinkButton href="/jobs" variant="outline">{t.clearFilters}</LinkButton>} />}
      <Pager page={page} total={total} size={PAGE_SIZE} base="/jobs" params={searchParams} />
    </>
  );
}
