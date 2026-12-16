import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Search, UserRoundCheck, FileSignature, Handshake, Wallet, ShieldCheck, Languages, Layers, ListChecks, Lock, Flag, Star } from 'lucide-react';
import { Logo } from '@/components/logo';
import { Avatar, Badge, Card, btn } from '@/components/ui';
import { JobCard, catName } from '@/components/discover';
import { getCategories, getServices, searchJobs, searchTalent } from '@/lib/data';
import { getDict, getLang } from '@/lib/i18n/server';
import { isConfigured } from '@/lib/supabase/config';
import { money } from '@/lib/utils';

const CAT_IMG: Record<string, string> = { 'web-development': '/img/c-dev.jpg', 'ui-ux-design': '/img/c-design.jpg', 'digital-marketing': '/img/c-marketing.jpg', writing: '/img/c-writing.jpg', 'video-editing': '/img/c-video.jpg', 'ai-automation': '/img/c-ai.jpg' };

export default async function Landing() {
  const t = getDict(), lang = getLang();
  const [cats, talent, jobs, services] = await Promise.all([getCategories(), searchTalent({}), searchJobs({}), getServices()]);
  const sample = !isConfigured && <Badge tone="amber" className="ml-3 align-middle">{t.sample}</Badge>;
  const steps = [
    [UserRoundCheck, 'Create one account', 'Work, hire, or both — switch modes any time without a second account.'],
    [Search, 'Find the right match', 'Search jobs, services, microtasks and people with real filters.'],
    [FileSignature, 'Agree on the work', 'Proposals, prices and deadlines are recorded on the platform.'],
    [Handshake, 'Deliver & approve', 'Projects and orders track every status change until approval.'],
  ] as const;
  const why = [
    [Layers, 'Four ways to work', 'Jobs, ready-made services, quick microtasks and a talent directory in one place.'],
    [ListChecks, 'Small tasks count', 'Microtasks let newcomers earn and build a track record from day one.'],
    [Languages, 'Built multilingual', 'English, Uzbek and Russian from the start, with more to come.'],
    [Wallet, 'Clear money flow', 'A double-entry ledger records every payment, fee and payout.'],
  ] as const;
  const safety = [[ShieldCheck, 'Server-side permissions', 'Every record is protected by row-level security in the database.'], [Flag, 'Report & block', 'Report listings, messages or users; moderators review every case.'], [Lock, 'No card storage', 'Payments go through licensed providers; we never store card numbers.']] as const;
  const faq = [
    ['Is SkillBridge free to join?', 'Yes. Creating an account, building a profile and applying to jobs is free.'],
    ['Can I both hire and work?', 'Yes. Choose “Both” when you register and switch between freelancer and client mode from your profile menu.'],
    ['What are microtasks?', 'Short, well-defined pieces of work with a fixed payment and deadline — translating a page, cleaning a sheet, designing a story template.'],
    ['How do payments work?', 'Payments run through a payment provider and are recorded in a ledger. Until a provider is connected, the platform runs a clearly marked sandbox flow.'],
    ['Who can take paid work?', 'Paid work and payouts require confirming you are 18 or older and may require identity verification depending on your country.'],
  ];
  return (
    <div className="bg-page">
      <header className="sticky top-0 z-40 border-b border-line/70 bg-white/85 backdrop-blur">
        <div className="mx-auto flex h-[68px] max-w-[1240px] items-center gap-6 px-4 sm:px-6">
          <Logo />
          <nav className="ml-6 hidden gap-6 text-[14.5px] text-ink/75 md:flex" aria-label="Public">
            <Link href="/jobs" className="hover:text-ink">{t.findJobs}</Link><Link href="/talent" className="hover:text-ink">{t.findTalent}</Link>
            <Link href="/services" className="hover:text-ink">{t.services}</Link><Link href="/tasks" className="hover:text-ink">{t.microtasks}</Link>
          </nav>
          <div className="ml-auto flex items-center gap-2"><Link href="/login" className={btn('ghost', 'md', 'hidden sm:inline-flex')}>{t.login}</Link><Link href="/register" className={btn('dark')}>{t.register}</Link></div>
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-[1240px] px-4 pb-10 pt-8 sm:px-6 sm:pt-12">
          <Card className="relative overflow-hidden border-line/60 bg-[linear-gradient(105deg,#fff_0%,#fff_45%,#eceef1_100%)] p-0">
            <div className="grid lg:grid-cols-[1.1fr_.9fr]">
              <div className="px-6 py-12 sm:px-12 sm:py-16">
                <Badge tone="green">{t.tagline}</Badge>
                <h1 className="mt-6 text-[42px] font-bold leading-[1.02] tracking-[-0.025em] text-ink sm:text-[58px]">{t.lHero}</h1>
                <p className="mt-5 max-w-[460px] text-[17px] leading-relaxed text-mute">{t.lHeroText}</p>
                <form action="/search" className="mt-8 flex max-w-[520px] gap-2 rounded-2xl border border-line bg-white p-1.5 shadow-card" role="search">
                  <Search className="ml-3 mt-3 h-5 w-5 shrink-0 text-mute" aria-hidden />
                  <input name="q" aria-label={t.search} placeholder={t.searchPh} className="min-w-0 flex-1 bg-transparent px-1 text-[15px] focus:outline-none" />
                  <button className={btn('dark')}>{t.search}</button>
                </form>
                <div className="mt-6 flex flex-wrap gap-3"><Link href="/jobs" className={btn('brand', 'lg')}>{t.findWork}<ArrowRight className="h-4 w-4" /></Link><Link href="/talent" className={btn('outline', 'lg')}>{t.hireTalent}</Link></div>
              </div>
              <div className="relative hidden min-h-[480px] lg:block">
                <div className="absolute bottom-0 right-8 top-10 w-[82%] overflow-hidden rounded-t-[30px]"><Image src="/img/hero.jpg" alt="Professional portrait" fill priority sizes="40vw" className="object-cover object-[50%_25%]" /></div>
                <div className="absolute bottom-10 left-0 w-[260px] rounded-2xl border border-white/70 bg-white/95 p-4 shadow-lift backdrop-blur">
                  <div className="flex -space-x-2.5">{talent.items.slice(0, 4).map((p) => <Avatar key={p.user_id} src={p.avatar_url} name={p.full_name} size={36} className="ring-2 ring-white" />)}</div>
                  <p className="mt-3 text-[14px] font-semibold text-ink">Developers, designers, translators</p><p className="text-[12.5px] text-mute">and more, in one marketplace</p>
                </div>
              </div>
            </div>
          </Card>
        </section>

        <section className="mx-auto max-w-[1240px] px-4 py-10 sm:px-6" aria-labelledby="cats">
          <h2 id="cats" className="text-[28px] font-semibold tracking-tight text-ink">{t.popularCats}</h2>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {cats.filter((c) => CAT_IMG[c.slug]).map((c) => (
              <li key={c.id}><Link href={`/jobs?cat=${c.id}`} className="group block"><div className="relative aspect-[4/5] overflow-hidden rounded-[20px] border border-line">
                <Image src={CAT_IMG[c.slug]} alt="" fill sizes="(min-width:1024px) 16vw, 45vw" className="object-cover transition duration-500 group-hover:scale-105" />
                <span className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" /><span className="absolute bottom-3 left-3.5 right-3 text-[15px] font-semibold text-white">{catName(c, lang)}</span></div></Link></li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap gap-2">{cats.filter((c) => !CAT_IMG[c.slug]).map((c) => <Link key={c.id} href={`/jobs?cat=${c.id}`} className="rounded-full border border-line bg-white px-3.5 py-1.5 text-[13.5px] text-ink/80 hover:border-brand hover:text-brand">{catName(c, lang)}</Link>)}</div>
        </section>

        <section className="mx-auto max-w-[1240px] px-4 py-10 sm:px-6">
          <div className="flex items-end justify-between"><h2 className="text-[28px] font-semibold tracking-tight text-ink">{t.featured}{sample}</h2><Link href="/talent" className="text-sm font-medium text-brand">{t.viewAll}</Link></div>
          <div className="no-scrollbar -mx-4 mt-6 flex snap-x gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:px-0 lg:grid-cols-6">
            {talent.items.slice(0, 6).map((p) => (
              <Link key={p.user_id} href={`/talent/${p.username}`} className="w-[200px] shrink-0 snap-start sm:w-auto"><Card hover className="p-5 text-center">
                <Avatar src={p.avatar_url} name={p.full_name} size={72} className="mx-auto" />
                <p className="mt-3 truncate font-semibold text-ink">{p.full_name}</p><p className="truncate text-[13px] text-mute">{p.headline?.split('·')[0]}</p>
                <p className="mt-2 flex items-center justify-center gap-1 text-[13px]"><Star className="h-3.5 w-3.5 fill-ink" />{p.rating_avg.toFixed(2)}</p>
              </Card></Link>
            ))}
          </div>
        </section>

        <section className="mx-auto grid max-w-[1240px] gap-8 px-4 py-10 sm:px-6 lg:grid-cols-2">
          <div>
            <div className="flex items-end justify-between"><h2 className="text-[28px] font-semibold tracking-tight">{t.latestJobs}{sample}</h2><Link href="/jobs" className="text-sm font-medium text-brand">{t.viewAll}</Link></div>
            <div className="mt-6 space-y-3">{jobs.items.slice(0, 3).map((j) => <JobCard key={j.id} job={j} t={t} compact />)}</div>
          </div>
          <div>
            <div className="flex items-end justify-between"><h2 className="text-[28px] font-semibold tracking-tight">{t.trending}{sample}</h2><Link href="/services" className="text-sm font-medium text-brand">{t.viewAll}</Link></div>
            <div className="mt-6 space-y-3">{services.slice(0, 3).map((s) => (
              <Link key={s.id} href="/services"><Card hover className="mb-3 flex items-center gap-4 p-3">
                <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl">{s.cover_url && <Image src={s.cover_url} alt="" fill sizes="112px" className="object-cover" />}</div>
                <div className="min-w-0"><p className="line-clamp-2 text-[15px] font-semibold leading-snug">{s.title}</p><p className="mt-1 text-[13px] text-mute">{s.seller?.full_name} · {t.from} <b className="text-ink">{money(s.price_from)}</b></p></div>
              </Card></Link>))}</div>
          </div>
        </section>

        <section id="how" className="mx-auto max-w-[1240px] px-4 py-14 sm:px-6">
          <h2 className="text-[28px] font-semibold tracking-tight">{t.howItWorks}</h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{steps.map(([I, h, p], i) => (
            <li key={h}><Card className="h-full p-6"><div className="flex items-center justify-between"><span className="grid h-11 w-11 place-items-center rounded-xl bg-dark text-white"><I className="h-5 w-5" /></span><span className="text-[13px] font-medium text-mute">Step {i + 1}</span></div>
              <h3 className="mt-5 text-[17px] font-semibold">{h}</h3><p className="mt-1.5 text-[14px] leading-relaxed text-mute">{p}</p></Card></li>))}</ol>
        </section>

        <section className="mx-auto max-w-[1240px] px-4 py-10 sm:px-6">
          <div className="grid gap-5 lg:grid-cols-[1fr_1.3fr]">
            <div className="rounded-card bg-dark p-8 text-white sm:p-10">
              <h2 className="text-[30px] font-semibold leading-tight tracking-tight">{t.why}</h2>
              <p className="mt-3 text-white/65">A marketplace where skill — not just reviews from years ago — gets you the next opportunity.</p>
              <ul className="mt-8 space-y-5">{safety.map(([I, h, p]) => <li key={h} className="flex gap-4"><I className="mt-0.5 h-5 w-5 shrink-0 text-brand-2" /><div><p className="font-medium">{h}</p><p className="text-[14px] text-white/60">{p}</p></div></li>)}</ul>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">{why.map(([I, h, p]) => <Card key={h} className="p-6"><I className="h-6 w-6 text-brand" /><h3 className="mt-4 text-[17px] font-semibold">{h}</h3><p className="mt-1.5 text-[14px] leading-relaxed text-mute">{p}</p></Card>)}</div>
          </div>
        </section>

        <section className="mx-auto max-w-[860px] px-4 py-14 sm:px-6" aria-labelledby="faq">
          <h2 id="faq" className="text-center text-[28px] font-semibold tracking-tight">{t.faq}</h2>
          <div className="mt-8 space-y-3">{faq.map(([q, a]) => (
            <details key={q} className="group rounded-2xl border border-line bg-white p-5 open:shadow-card"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[16px] font-medium">{q}<span className="text-xl text-mute transition group-open:rotate-45">+</span></summary><p className="mt-3 text-[15px] leading-relaxed text-mute">{a}</p></details>))}</div>
        </section>

        <section className="mx-auto max-w-[1240px] px-4 pb-16 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-6 rounded-card bg-[linear-gradient(140deg,#0b4a3d,#087F67_60%,#12A383)] p-8 text-white sm:flex-row sm:items-center sm:p-12">
            <div><p className="text-[30px] font-semibold leading-tight tracking-tight">{t.tagline}</p><p className="mt-2 text-white/75">{t.lHeroText}</p></div>
            <Link href="/register" className="inline-flex h-12 shrink-0 items-center gap-2 rounded-xl bg-white px-6 font-semibold text-[#0b4a3d]">{t.register}<ArrowRight className="h-4 w-4" /></Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-white">
        <div className="mx-auto grid max-w-[1240px] gap-8 px-4 py-12 sm:grid-cols-4 sm:px-6">
          <div><Logo /><p className="mt-3 text-[14px] text-mute">{t.tagline}</p></div>
          {[['Platform', [['/jobs', t.findJobs], ['/talent', t.findTalent], ['/services', t.services], ['/tasks', t.microtasks]]], ['Company', [['/#how', t.howItWorks], ['/pricing', 'Pricing'], ['/help', t.helpCenter]]], ['Legal', [['/terms', 'Terms'], ['/privacy', 'Privacy']]]].map(([h, links]) => (
            <div key={h as string}><p className="text-[13px] font-semibold uppercase tracking-wide text-mute">{h as string}</p><ul className="mt-3 space-y-2">{(links as string[][]).map(([href, l]) => <li key={href}><Link href={href} className="text-[14.5px] text-ink/80 hover:text-ink">{l}</Link></li>)}</ul></div>
          ))}
        </div>
        <p className="border-t border-line py-5 text-center text-[13px] text-mute">© {new Date().getFullYear()} SkillBridge</p>
      </footer>
    </div>
  );
}
