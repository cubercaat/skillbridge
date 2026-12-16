import Link from 'next/link';
import { MailCheck } from 'lucide-react';
import { getDict } from '@/lib/i18n/server';
export const metadata = { title: 'Verify your email' };
export default function Page({ searchParams }: { searchParams: { email?: string } }) {
  const t = getDict();
  return (
    <div className="text-center">
      <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-brand-50"><MailCheck className="h-8 w-8 text-brand" /></span>
      <h1 className="mt-6 text-[28px] font-semibold tracking-tight">{t.checkEmail}</h1>
      <p className="mt-2 text-mute">{t.checkEmailText}</p>
      {searchParams.email && <p className="mt-4 inline-block rounded-xl bg-work px-4 py-2 text-sm font-medium">{searchParams.email}</p>}
      <p className="mt-8 text-sm text-mute"><Link href="/login" className="font-medium text-ink hover:underline">{t.login}</Link></p>
    </div>
  );
}
