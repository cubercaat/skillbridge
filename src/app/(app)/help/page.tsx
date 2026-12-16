import { LifeBuoy, UserRound, Briefcase, Package, Wallet, ShieldAlert } from 'lucide-react';
import { Top } from '@/components/shell';
import { Card } from '@/components/ui';
import { getDict } from '@/lib/i18n/server';

export const metadata = { title: 'Help Center' };
const topics = [
  [UserRound, 'Account', [['Switching between freelancer and client', 'Open the profile menu (top right) and choose “Switch mode”, or use Settings. Only accounts registered as “Both” can switch.'], ['Changing language', 'Use the EN / UZ / RU buttons in the profile menu or Settings.'], ['Deleting your account', 'Settings → Delete account. This removes your data permanently.']]],
  [Briefcase, 'Jobs', [['Posting a job', 'Click “Post a Job”, describe the outcome, set a budget range and publish. You get a notification for every application.'], ['Hiring', 'Open My Jobs → a job → Applicants. Shortlist, reject or hire. Hiring creates a project and closes the job.'], ['Withdrawing an application', 'My Applications → Withdraw. Possible until the client accepts or rejects it.']]],
  [Package, 'Services & microtasks', [['Accepting a microtask', 'Some tasks are exclusive (one worker), others allow several. You can hold up to five open tasks at a time.']]],
  [Wallet, 'Payments', [['When do I get paid?', 'Payment processing launches with a licensed provider. Every payment will be recorded in a ledger visible under Earnings.'], ['Age requirement', 'Paid work and payouts require confirming you are 18 or older.']]],
  [ShieldAlert, 'Safety', [['Stay on the platform', 'Never pay outside SkillBridge, never share passwords or one-time codes, and be careful with unexpected links or files.'], ['Report a problem', 'Use the report option on any listing or profile. Moderators review every report.']]],
] as const;
export default function Help() {
  const t = getDict();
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
