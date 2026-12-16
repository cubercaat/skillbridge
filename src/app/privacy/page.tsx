import Link from 'next/link';
import { Logo } from '@/components/logo';
export const metadata = { title: 'Privacy Policy' };
export default function Page() {
  return (
    <div className="min-h-dvh bg-white">
      <header className="border-b border-line"><div className="mx-auto flex h-16 max-w-3xl items-center px-5"><Logo /></div></header>
      <main className="mx-auto max-w-3xl px-5 py-12 text-[15.5px] leading-[1.75] text-ink/85">
        <h1 className="text-[34px] font-semibold tracking-tight text-ink">Privacy Policy</h1>
        <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">Draft. This text must be reviewed by a qualified lawyer for each country you operate in before launch.</p>
        <h2 className="mt-8 text-xl font-semibold text-ink">What we collect</h2><p className="mt-2">Account details (name, username, email, country, language), profile content you add, and records of jobs, orders, messages and payments needed to run the service.</p><h2 className="mt-8 text-xl font-semibold text-ink">What we never do</h2><p className="mt-2">We do not store payment card numbers and do not sell personal data. Private messages are visible only to conversation members and, when a report is filed, to moderators.</p><h2 className="mt-8 text-xl font-semibold text-ink">Your controls</h2><p className="mt-2">You can hide your profile from search, edit your data and delete your account from Settings.</p>
        <p className="mt-10"><Link href="/" className="font-medium text-brand">← Home</Link></p>
      </main>
    </div>
  );
}
