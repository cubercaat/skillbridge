import Link from 'next/link';
import { Check } from 'lucide-react';
import { Top } from '@/components/shell';
import { Badge, Card, btn } from '@/components/ui';
export const metadata = { title: 'Plans' };
const plans = [
  { name: 'Free', price: '$0', note: 'Everything you need to start', items: ['Public profile & portfolio', 'Apply to jobs', 'Accept microtasks', 'Post jobs and hire'], cta: ['/register', 'Create free account'], dark: false },
  { name: 'SkillBridge Pro', price: 'Coming soon', note: 'For people who work here every week', items: ['Highlighted profile in Find Talent', 'More active applications', 'Profile & proposal analytics', 'Priority support'], cta: ['/help', 'Ask about Pro'], dark: true },
];
export default function Pricing() {
  return (
    <>
      <Top title="Plans" />
      <div className="grid gap-5 md:grid-cols-2">
        {plans.map((p) => (
          <Card key={p.name} className={p.dark ? 'border-0 bg-[linear-gradient(140deg,#0b4a3d,#087F67_60%,#12A383)] p-8 text-white' : 'p-8'}>
            <div className="flex items-center justify-between"><p className="text-[22px] font-semibold">{p.name}</p>{p.dark && <Badge className="border-white/30 bg-white/15 text-white">Pro</Badge>}</div>
            <p className="mt-4 text-[34px] font-bold tracking-tight">{p.price}</p>
            <p className={p.dark ? 'text-white/75' : 'text-mute'}>{p.note}</p>
            <ul className="mt-6 space-y-3">{p.items.map((i) => <li key={i} className="flex items-center gap-3"><Check className={`h-5 w-5 ${p.dark ? 'text-white' : 'text-brand'}`} />{i}</li>)}</ul>
            <Link href={p.cta[0]} className={p.dark ? 'mt-8 inline-flex h-12 items-center rounded-xl bg-white px-6 font-semibold text-[#0b4a3d]' : btn('dark', 'lg', 'mt-8')}>{p.cta[1]}</Link>
          </Card>
        ))}
      </div>
    </>
  );
}
