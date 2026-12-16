import Link from 'next/link';
import { FileText } from 'lucide-react';
import { Top, DemoBanner } from '@/components/shell';
import { Badge, Card, Empty, LinkButton } from '@/components/ui';
import { WithdrawButton } from '@/components/forms';
import { getMe, getMyApplications } from '@/lib/data';
import { getDict } from '@/lib/i18n/server';
import { money, ago } from '@/lib/utils';

export const metadata = { title: 'My Applications' };
const tone = { pending: 'gray', under_review: 'amber', shortlisted: 'green', accepted: 'dark', rejected: 'red', withdrawn: 'gray' } as const;
export default async function Applications() {
  const t = getDict();
  const me = await getMe();
  const apps = me ? await getMyApplications(me.id) : [];
  return (
    <>
      <Top title={t.applications} icon={<FileText className="h-7 w-7" strokeWidth={1.8} />} />
      <DemoBanner />
      {apps.length === 0 ? <Empty title="No applications yet" text="Find a job that fits your skills and send your first proposal." action={<LinkButton href="/jobs" variant="brand">{t.findJobs}</LinkButton>} /> : (
        <Card className="divide-y divide-line p-0">
          {apps.map((a) => (
            <div key={a.id} className="flex flex-wrap items-center gap-4 p-5">
              <div className="min-w-0 flex-1">
                <Link href={`/jobs/${a.job_id}`} className="text-[16px] font-semibold text-ink hover:text-brand">{a.job?.title}</Link>
                <p className="mt-1 text-[13px] text-mute">{ago(a.created_at)} · {money(a.proposed_amount)} · {a.delivery_days} {t.days}</p>
              </div>
              <Badge tone={tone[a.status]}>{a.status.replace('_', ' ')}</Badge>
              {['pending', 'under_review', 'shortlisted'].includes(a.status) && <WithdrawButton appId={a.id} />}
            </div>
          ))}
        </Card>
      )}
    </>
  );
}
