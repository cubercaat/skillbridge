import Link from 'next/link';
import { Search } from 'lucide-react';
import { Top, DemoBanner } from '@/components/shell';
import { JobCard, TalentCard } from '@/components/discover';
import { Card, Empty } from '@/components/ui';
import { searchJobs, searchTalent, getServices } from '@/lib/data';
import { getDict } from '@/lib/i18n/server';
import { money } from '@/lib/utils';

export const metadata = { title: 'Search' };
export default async function SearchPage({ searchParams }: { searchParams: { q?: string } }) {
  const t = getDict();
  const q = (searchParams.q ?? '').trim().slice(0, 100);
  const [jobs, talent, services] = q ? await Promise.all([searchJobs({ q }), searchTalent({ q }), getServices(q)]) : [{ items: [], total: 0 }, { items: [], total: 0 }, []];
  const none = q && !jobs.total && !talent.total && !services.length;
  return (
    <>
      <Top title={t.search} icon={<Search className="h-7 w-7" strokeWidth={1.8} />} />
      <DemoBanner />
      {q && <p className="mb-5 text-[15px] text-mute">Results for <b className="text-ink">“{q}”</b></p>}
      {!q && <Empty title="Search jobs, talent and services" text="Use the search box above." />}
      {none && <Empty title={t.noResults} text="Try a broader word, or a skill like “React” or “translation”." />}
      {jobs.total > 0 && <section className="mb-8"><div className="mb-3 flex justify-between px-1"><h2 className="text-lg font-semibold">{t.findJobs} · {jobs.total}</h2><Link className="text-sm font-medium text-brand" href={`/jobs?q=${encodeURIComponent(q)}`}>{t.viewAll}</Link></div><div className="grid gap-4">{jobs.items.slice(0, 4).map((j) => <JobCard key={j.id} job={j} t={t} compact />)}</div></section>}
      {talent.total > 0 && <section className="mb-8"><h2 className="mb-3 px-1 text-lg font-semibold">{t.findTalent} · {talent.total}</h2><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{talent.items.slice(0, 6).map((p) => <TalentCard key={p.user_id} p={p} t={t} />)}</div></section>}
      {services.length > 0 && <section><h2 className="mb-3 px-1 text-lg font-semibold">{t.services} · {services.length}</h2><Card className="divide-y divide-line p-2">{services.slice(0, 8).map((s) => <Link key={s.id} href={`/services?q=${encodeURIComponent(q)}`} className="flex justify-between gap-4 rounded-xl px-4 py-3 hover:bg-work"><span>{s.title}</span><span className="shrink-0 text-mute">{t.from} {money(s.price_from)}</span></Link>)}</Card></section>}
    </>
  );
}
