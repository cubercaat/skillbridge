import Image from 'next/image';
import { Logo } from '@/components/logo';
import { LangSwitch } from '@/components/shell';
import { getDict } from '@/lib/i18n/server';
import { isConfigured } from '@/lib/supabase/config';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const t = getDict();
  return (
    <div className="grid min-h-dvh bg-white lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="flex flex-col px-6 py-7 sm:px-12">
        <div className="flex items-center justify-between gap-3"><Logo /><LangSwitch className="flex" /></div>
        <div className="mx-auto flex w-full max-w-[440px] flex-1 flex-col justify-center py-10">
          {!isConfigured && <p role="note" className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-[13px] text-amber-800">{t.demoBanner}</p>}
          {children}
        </div>
        <p className="text-[12.5px] text-mute">© SkillBridge · <a href="/terms" className="hover:underline">{t.terms}</a> · <a href="/privacy" className="hover:underline">{t.privacy}</a></p>
      </div>
      <div className="relative hidden p-4 lg:block">
        <div className="relative h-full overflow-hidden rounded-[30px] bg-[#e9eaec]">
          <Image src="/img/hero.jpg" alt="" fill priority sizes="50vw" className="object-cover object-[50%_25%]" />
          <div className="absolute inset-x-6 bottom-6 rounded-[22px] border border-white/40 bg-white/85 p-6 backdrop-blur">
            <p className="text-[22px] font-semibold leading-tight tracking-tight text-ink">{t.tagline}</p>
            <p className="mt-2 text-[14px] text-mute">{t.heroText}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
