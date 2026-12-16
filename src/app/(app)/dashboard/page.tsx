import Link from 'next/link';
import { Compass } from 'lucide-react';
import { Top, DemoBanner } from '@/components/shell';
import { HeroBanner, ActivityCard, TopTalent, ActionCards, CategoryShowcase, ProCard, JobCard } from '@/components/discover';
import { getCategories, getDashboardStats, getMe, profileCompletion, searchJobs, searchTalent } from '@/lib/data';
import { getDict, getLang } from '@/lib/i18n/server';
import { demoMe } from '@/lib/demo';
import { Card, btn } from '@/components/ui';

export const metadata = { title: 'Discover' };

export default async function DiscoverPage() {
  const t = getDict(), lang = getLang();
  const me = await getMe();
  const [cats, talent, jobs, stats] = await Promise.all([getCategories(), searchTalent({}), searchJobs({}), getDashboardStats(me?.id)]);
  const name = (me?.full_name ?? demoMe.full_name).split(' ')[0];
  const completion = me ? profileCompletion(me) : null;
  return (
    <>
      <Top title={t.discover} icon={<Compass className="h-7 w-7" strokeWidth={1.8} />} />
      <DemoBanner />
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight text-ink md:hidden">{t.discover}</h1>
          <p className="text-[15px] text-mute"><span className="font-medium text-ink">{t.welcome}, {name}.</span> {t.welcomeSub}</p>
        </div>
        {completion !== null && completion < 100 && (
          <Link href="/onboarding" className="flex items-center gap-3 rounded-full border border-line bg-white py-1.5 pl-4 pr-1.5 text-[13px] text-ink transition hover:border-ink/20">
            {t.profileComplete} <span className="font-semibold tabular-nums">{completion}%</span>
            <span className="h-1.5 w-20 overflow-hidden rounded-full bg-line"><span className="block h-full bg-brand" style={{ width: `${completion}%` }} /></span>
            <span className="rounded-full bg-dark px-3 py-1 text-xs font-medium text-white">{t.next}</span>
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_340px] [&>*]:min-w-0">
        <div className="space-y-5"><HeroBanner t={t} /><ActionCards t={t} /></div>
        <div className="grid gap-5 sm:grid-cols-2 xl:block xl:space-y-5"><ActivityCard t={t} stats={stats} /><TopTalent t={t} people={talent.items} /></div>
        <CategoryShowcase t={t} cats={cats} lang={lang} />
        <ProCard t={t} />
        <section className="xl:col-span-2" aria-labelledby="rec">
          <div className="mb-3 mt-2 flex items-center justify-between px-1">
            <h2 id="rec" className="text-[19px] font-semibold tracking-tight text-ink">{t.recommendedJobs}</h2>
            <Link href="/jobs" className="text-[14px] font-medium text-brand hover:underline">{t.viewAll}</Link>
          </div>
          {jobs.items.length ? <div className="grid gap-4 lg:grid-cols-2">{jobs.items.slice(0, 4).map((j) => <JobCard key={j.id} job={j} t={t} />)}</div>
            : <Card className="flex flex-wrap items-center justify-between gap-4 p-6"><p className="text-mute">No open jobs yet. Be the first to post one.</p><Link href="/dashboard/jobs/new" className={btn('dark')}>{t.postJob}</Link></Card>}
        </section>
      </div>
    </>
  );
}
