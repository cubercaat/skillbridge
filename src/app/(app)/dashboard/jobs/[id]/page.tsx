import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Star } from 'lucide-react';
import { Top, DemoBanner } from '@/components/shell';
import { Avatar, Badge, Card, Empty } from '@/components/ui';
import { ApplicantActions } from '@/components/forms';
import { getApplicants, getJob, getMe } from '@/lib/data';
import { getDict } from '@/lib/i18n/server';
import { money, ago } from '@/lib/utils';

const tone = { pending: 'gray', under_review: 'amber', shortlisted: 'green', accepted: 'dark', rejected: 'red', withdrawn: 'gray' } as const;
export default async function Applicants({ params }: { params: { id: string } }) {
  const t = getDict();
  const [job, me] = await Promise.all([getJob(params.id), getMe()]);
  if (!job || (me && me.id !== job.client_id)) notFound();
  const apps = await getApplicants(job.id); // RLS returns rows only to the job owner
  return (
    <>
      <Top title={t.applicants} />
      <DemoBanner />
      <Link href="/dashboard/jobs" className="mb-4 inline-flex items-center gap-2 text-sm text-mute hover:text-ink"><ArrowLeft className="h-4 w-4" />{t.myJobs}</Link>
      <h2 className="mb-5 text-[20px] font-semibold tracking-tight text-ink">{job.title}</h2>
      {apps.length === 0 ? <Empty title="No applications yet" text="You'll get a notification as soon as someone applies." /> : (
        <div className="space-y-4">
          {apps.map((a) => a.freelancer && (
            <Card key={a.id} className="p-5 sm:p-6">
              <div className="flex flex-wrap items-start gap-4">
                <Avatar src={a.freelancer.avatar_url} name={a.freelancer.full_name} size={52} />
                <div className="min-w-0 flex-1">
                  <Link href={`/talent/${a.freelancer.username}`} className="text-[16px] font-semibold text-ink hover:text-brand">{a.freelancer.full_name}</Link>
                  <p className="text-[13.5px] text-mute">{a.freelancer.headline}</p>
                  <p className="mt-1 flex items-center gap-1 text-[13px] text-ink/80"><Star className="h-3.5 w-3.5 fill-ink" />{a.freelancer.rating_avg.toFixed(2)} · {a.freelancer.completed_count} {t.projectsDone} · {ago(a.created_at)}</p>
                </div>
                <div className="text-right"><p className="text-[18px] font-semibold tabular-nums">{money(a.proposed_amount)}</p><p className="text-[13px] text-mute">{a.delivery_days} {t.days}</p></div>
              </div>
              <p className="mt-4 whitespace-pre-line rounded-xl bg-work p-4 text-[14.5px] leading-relaxed text-ink/85">{a.cover_letter}</p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3"><Badge tone={tone[a.status]}>{a.status.replace('_', ' ')}</Badge><ApplicantActions appId={a.id} status={a.status} /></div>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
