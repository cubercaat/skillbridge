import Link from 'next/link';
import { FolderKanban, Plus } from 'lucide-react';
import { Top, DemoBanner } from '@/components/shell';
import { Badge, Card, Empty, LinkButton } from '@/components/ui';
import { CloseJobButton } from '@/components/forms';
import { getMe, getMyJobs } from '@/lib/data';
import { getDict } from '@/lib/i18n/server';
import { money, ago } from '@/lib/utils';

export const metadata = { title: 'My Jobs' };
const tone = { open: 'green', draft: 'gray', closed: 'gray', filled: 'dark' } as const;
export default async function MyJobs() {
  const t = getDict();
  const me = await getMe();
  const jobs = me ? await getMyJobs(me.id) : [];
  return (
    <>
      <Top title={t.myJobs} icon={<FolderKanban className="h-7 w-7" strokeWidth={1.8} />} />
      <DemoBanner />
      <div className="mb-5 flex justify-end"><LinkButton href="/dashboard/jobs/new"><Plus className="h-4 w-4" />{t.postJob}</LinkButton></div>
      {jobs.length === 0 ? <Empty title="You haven't posted a job yet" text="Describe what you need and freelancers will send proposals." action={<LinkButton href="/dashboard/jobs/new" variant="brand">{t.postJob}</LinkButton>} /> : (
        <Card className="divide-y divide-line p-0">
          {jobs.map((j) => (
            <div key={j.id} className="flex flex-wrap items-center gap-4 p-5">
              <div className="min-w-0 flex-1">
                <Link href={`/dashboard/jobs/${j.id}`} className="text-[16px] font-semibold text-ink hover:text-brand">{j.title}</Link>
                <p className="mt-1 text-[13px] text-mute">{ago(j.created_at)} · {money(j.budget_min)}–{money(j.budget_max)}</p>
              </div>
              <Badge tone={tone[j.status]}>{j.status}</Badge>
              <Link href={`/dashboard/jobs/${j.id}`} className="text-sm font-medium text-ink hover:text-brand">{j.applications_count} {t.applicants.toLowerCase()}</Link>
              {j.status === 'open' && <CloseJobButton jobId={j.id} />}
            </div>
          ))}
        </Card>
      )}
    </>
  );
}
