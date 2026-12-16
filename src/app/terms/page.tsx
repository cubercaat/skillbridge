import Link from 'next/link';
import { Logo } from '@/components/logo';
export const metadata = { title: 'Terms of Service' };
export default function Page() {
  return (
    <div className="min-h-dvh bg-white">
      <header className="border-b border-line"><div className="mx-auto flex h-16 max-w-3xl items-center px-5"><Logo /></div></header>
      <main className="mx-auto max-w-3xl px-5 py-12 text-[15.5px] leading-[1.75] text-ink/85">
        <h1 className="text-[34px] font-semibold tracking-tight text-ink">Terms of Service</h1>
        <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">Draft. This text must be reviewed by a qualified lawyer for each country you operate in before launch.</p>
        <h2 className="mt-8 text-xl font-semibold text-ink">Using SkillBridge</h2><p className="mt-2">You must provide accurate information, keep your account secure and use the platform only for lawful work. Paid work and payouts are available only to users aged 18 or older.</p><h2 className="mt-8 text-xl font-semibold text-ink">Listings and conduct</h2><p className="mt-2">Fraudulent offers, impersonation, harassment, spam and requests to pay or communicate off-platform are prohibited and may lead to suspension.</p><h2 className="mt-8 text-xl font-semibold text-ink">Payments</h2><p className="mt-2">Payments are processed by third-party providers. SkillBridge may charge a service fee disclosed before you pay.</p>
        <p className="mt-10"><Link href="/" className="font-medium text-brand">← Home</Link></p>
      </main>
    </div>
  );
}
