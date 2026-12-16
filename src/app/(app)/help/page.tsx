import { LifeBuoy, UserRound, Briefcase, Package, Wallet, ShieldAlert } from 'lucide-react';
import { Top } from '@/components/shell';
import { Card } from '@/components/ui';
import { getDict } from '@/lib/i18n/server';

export const metadata = { title: 'Help Center' };
export default function Help() {
  const t = getDict();
  const topics = [
    [UserRound, t.hAccount, [[t.hq1, t.ha1], [t.hq2, t.ha2], [t.hq3, t.ha3]]],
    [Briefcase, t.hJobs, [[t.hq4, t.ha4], [t.hq5, t.ha5], [t.hq6, t.ha6]]],
    [Package, t.hServices, [[t.hq7, t.ha7]]],
    [Wallet, t.hPayments, [[t.hq8, t.ha8], [t.hq9, t.ha9]]],
    [ShieldAlert, t.hSafety, [[t.hq10, t.ha10], [t.hq11, t.ha11]]],
  ] as const;
  return (
    <>
      <Top title={t.helpCenter} icon={<LifeBuoy className="h-7 w-7" strokeWidth={1.8} />} />
      <div className="grid gap-5 lg:grid-cols-2">
        {topics.map(([I, h, qs]) => (
          <Card key={h} className="p-6">
            <h2 className="flex items-center gap-3 text-[18px] font-semibold"><span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand"><I className="h-5 w-5" /></span>{h}</h2>
            <div className="mt-4 divide-y divide-line">{qs.map(([q, a]) => <details key={q} className="group py-3"><summary className="cursor-pointer list-none font-medium text-ink">{q}</summary><p className="mt-2 text-[14.5px] leading-relaxed text-mute">{a}</p></details>)}</div>
          </Card>
        ))}
      </div>
    </>
  );
}
