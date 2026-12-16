import { Bookmark } from 'lucide-react';
import { Top, DemoBanner } from '@/components/shell';
import { JobCard, TalentCard } from '@/components/discover';
import { Empty, LinkButton } from '@/components/ui';
import { getMe, getSaved } from '@/lib/data';
import { getDict } from '@/lib/i18n/server';

export const metadata = { title: 'Saved' };
export default async function Saved() {
  const t = getDict();
  const me = await getMe();
  const s = me ? await getSaved(me.id) : { jobs: [], talent: [], services: [] };
  return (
    <>
      <Top title={t.saved} icon={<Bookmark className="h-7 w-7" strokeWidth={1.8} />} />
      <DemoBanner />
      {!s.jobs.length && !s.talent.length ? <Empty title="Nothing saved yet" text="Tap Save on any job or freelancer to keep it here." action={<LinkButton href="/jobs" variant="outline">{t.findJobs}</LinkButton>} /> : <>
        {s.jobs.length > 0 && <section className="mb-8"><h2 className="mb-3 px-1 text-lg font-semibold">{t.findJobs}</h2><div className="grid gap-4">{s.jobs.map((j) => <JobCard key={j.id} job={j} t={t} compact />)}</div></section>}
        {s.talent.length > 0 && <section><h2 className="mb-3 px-1 text-lg font-semibold">{t.findTalent}</h2><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{s.talent.map((p) => <TalentCard key={p.user_id} p={{ ...p, skills: [] }} t={t} />)}</div></section>}
      </>}
    </>
  );
}
