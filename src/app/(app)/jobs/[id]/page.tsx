import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, CalendarDays, Clock, Layers, MapPin, ShieldCheck, Users } from 'lucide-react';
import { Top, DemoBanner } from '@/components/shell';
import { Avatar, Badge, Card } from '@/components/ui';
import { ApplyButton, SaveButton } from '@/components/forms';
import { getJob, myApplicationFor, getMe } from '@/lib/data';
import { getDict } from '@/lib/i18n/server';
import { money, ago } from '@/lib/utils';
import { isConfigured } from '@/lib/supabase/config';

export default async function JobPage({ params }: { params: { id: string } }) {
  const t = getDict();
  const [job, me] = await Promise.all([getJob(params.id), getMe()]);
  if (!job) notFound();
  const mine = await myApplicationFor(job.id, me?.id);
  const isOwner = me?.id === job.client_id;
  const facts = [
    [t.budget, `${money(job.budget_min)}–${money(job.budget_max)}${job.pay_type === 'hourly' ? t.perHour : ''}`, Layers],
    [t.deadline, job.deadline ?? '—', CalendarDays], [t.level, job.experience, Users],
    [t.duration, job.duration ?? '—', Clock], ['Location', job.is_remote ? t.remote : job.location, MapPin],
  ] as const;
  return (
    <>
      <Top />
      <DemoBanner />
      <Link href="/jobs" className="mb-4 inline-flex items-center gap-2 text-sm text-mute hover:text-ink"><ArrowLeft className="h-4 w-4" />{t.findJobs}</Link>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Card className="p-6 sm:p-8">
          <p className="text-[13px] text-mute">{ago(job.created_at)} · {job.pay_type === 'hourly' ? t.hourly : t.fixed} · {job.applications_count} {t.proposals.toLowerCase()}</p>
          <h1 className="mt-2 text-[26px] font-semibold leading-tight tracking-tight text-ink sm:text-[30px]">{job.title}</h1>
          <div className="mt-4 flex flex-wrap gap-2">{job.skills.map((s) => <Badge key={s}>{s}</Badge>)}</div>
          <div className="mt-6 whitespace-pre-line border-t border-line pt-6 text-[15.5px] leading-[1.7] text-ink/90">{job.description}</div>
        </Card>
        <div className="space-y-5">
          <Card className="p-6">
            <dl className="space-y-3.5">
              {facts.map(([k, v, I]) => <div key={k} className="flex items-center gap-3 text-[14px]"><I className="h-4 w-4 text-mute" /><dt className="text-mute">{k}</dt><dd className="ml-auto font-medium capitalize text-ink">{v}</dd></div>)}
            </dl>
            <div className="mt-6 space-y-2.5">
              {!isOwner && job.status === 'open' && (me || !isConfigured
                ? <ApplyButton jobId={job.id} suggested={job.budget_min} disabled={!!mine} />
                : <Link href={`/login?next=/jobs/${job.id}`} className="flex h-12 w-full items-center justify-center rounded-xl bg-brand text-[15px] font-medium text-white">{t.apply}</Link>)}
              {isOwner && <Link href={`/dashboard/jobs/${job.id}`} className="flex h-12 w-full items-center justify-center rounded-xl bg-dark text-[15px] font-medium text-white">{t.applicants}</Link>}
              {!isOwner && <SaveButton kind="job" id={job.id} />}
            </div>
          </Card>
          {job.client && (
            <Card className="p-6">
              <p className="mb-4 text-[13px] font-medium uppercase tracking-wide text-mute">{t.aboutClient}</p>
              <div className="flex items-center gap-3"><Avatar src={job.client.avatar_url} name={job.client.full_name} size={44} />
                <div><p className="font-semibold text-ink">{job.client.full_name}</p><p className="text-[13px] text-mute">{job.client.country}</p></div></div>
              <p className="mt-4 flex items-start gap-2 rounded-xl bg-brand-50 p-3 text-[12.5px] text-brand"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />Keep messages and payments on SkillBridge — never pay or share passwords outside the platform.</p>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
