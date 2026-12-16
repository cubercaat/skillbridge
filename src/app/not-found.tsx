import Link from 'next/link';
import { Logo } from '@/components/logo';
import { getDict } from '@/lib/i18n/server';
export default function NotFound() {
  const t = getDict();
  return (
    <div className="grid min-h-dvh place-items-center bg-page px-6 text-center">
      <div><div className="flex justify-center"><Logo /></div><p className="mt-10 text-[64px] font-bold tracking-tight text-ink">404</p><p className="text-mute">{t.notFound}</p>
        <Link href="/" className="mt-6 inline-flex h-11 items-center rounded-xl bg-dark px-5 text-sm font-medium text-white">{t.goHome}</Link></div>
    </div>
  );
}
