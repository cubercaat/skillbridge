import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ArrowUpRight, Briefcase, Clock, MapPin, Star, Sparkles } from 'lucide-react';
import { Avatar, Badge, Card, btn } from './ui';
import type { Dict } from '@/lib/i18n/dict';
import type { Category, Job, Talent } from '@/lib/types';
import { ago, money } from '@/lib/utils';

export function HeroBanner({ t }: { t: Dict }) {
  return (
    <Card className="relative isolate overflow-hidden border-line/60 bg-[linear-gradient(105deg,#ffffff_0%,#ffffff_42%,#eceef1_100%)] p-0">
      <div className="grid min-h-[340px] grid-cols-1 md:grid-cols-[1.08fr_.92fr]">
        <div className="relative z-10 flex flex-col justify-center px-7 py-9 sm:px-10 sm:py-11">
          <span className="mb-5 inline-flex w-fit items-center gap-2 rounded-full border border-brand/15 bg-brand-50 px-3 py-1 text-[12.5px] font-medium text-brand">
            <Sparkles className="h-3.5 w-3.5" />{t.tagline}
          </span>
          <h2 className="text-[38px] font-bold uppercase leading-[1.02] tracking-[-0.02em] text-ink sm:text-[46px]">
            {t.heroTitle1}<br />{t.heroTitle2}
          </h2>
          <p className="mt-5 max-w-[380px] text-[15px] leading-relaxed text-mute">{t.heroText}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/talent" className={btn('dark', 'lg')}>{t.exploreTalent}<ArrowRight className="h-4 w-4" /></Link>
            <Link href="/jobs" className={btn('outline', 'lg')}>{t.findWork}</Link>
          </div>
        </div>
        <div className="relative h-[280px] md:h-auto">
          <div className="absolute bottom-0 left-6 right-6 top-2 overflow-hidden rounded-t-[26px] md:left-auto md:top-6 md:w-[86%]">
            <Image src="/img/hero.jpg" alt="Professional smiling in a studio portrait" fill priority sizes="(min-width:768px) 40vw, 100vw" className="object-cover object-[50%_30%]" />
          </div>
          <div className="absolute bottom-5 left-3 z-10 md:bottom-7 md:left-2 flex items-center gap-3 rounded-2xl border border-white/60 bg-white/90 px-4 py-3 shadow-lift backdrop-blur">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand text-white"><Briefcase className="h-[18px] w-[18px]" /></span>
            <div><p className="text-[13px] font-semibold text-ink">Jobs · Services · Microtasks</p><p className="text-[12px] text-mute">One account, both sides</p></div>
          </div>
        </div>
      </div>
    </Card>
  );
}

export function ActivityCard({ t, stats }: { t: Dict; stats: { pending: number; active: number; completed: number } | null }) {
  const s = stats ?? { pending: 0, active: 0, completed: 0 };
  const total = s.pending + s.active + s.completed;
  const pct = total ? Math.round((s.completed / total) * 100) : 0;
  const r = 40, c = 2 * Math.PI * r;
  return (
    <Card className="p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="text-[19px] font-semibold tracking-tight text-ink">{t.todayActivity}</h3>
          <dl className="mt-5 space-y-2.5 text-[14px]">
            {[[t.completed, s.completed], [t.activeProjects, s.active], [t.pendingApps, s.pending]].map(([k, v]) => (
              <div key={k as string} className="flex items-center gap-3"><dt className="text-mute">{k}</dt><dd className="ml-auto font-semibold tabular-nums text-ink">{v}</dd></div>
            ))}
          </dl>
        </div>
        <div className="relative shrink-0" role="img" aria-label={`${pct}% ${t.completed}`}>
          <svg width="104" height="104" viewBox="0 0 104 104" className="-rotate-90">
            <circle cx="52" cy="52" r={r} fill="none" stroke="#EDEEF1" strokeWidth="9" />
            <circle cx="52" cy="52" r={r} fill="none" stroke="#087F67" strokeWidth="9" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)} className="transition-[stroke-dashoffset] duration-700" />
          </svg>
          <span className="absolute inset-0 grid place-items-center text-[20px] font-semibold tabular-nums text-ink">{pct}%</span>
        </div>
      </div>
      {!stats && <p className="mt-4 border-t border-line pt-3 text-[12.5px] text-mute">Your real numbers appear here once you start working.</p>}
    </Card>
  );
}

export function TopTalent({ t, people }: { t: Dict; people: Talent[] }) {
  return (
    <div>
      <h3 className="mb-3 px-1 text-[19px] font-semibold tracking-tight text-ink">{t.topTalent}</h3>
      <Card className="p-3">
        <ul>
          {people.slice(0, 3).map((p) => (
            <li key={p.user_id}>
              <Link href={`/talent/${p.username}`} className="group flex items-center gap-3.5 rounded-2xl p-3 transition hover:bg-work">
                <Avatar src={p.avatar_url} name={p.full_name} size={50} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[16px] font-medium text-ink">{p.full_name}</p>
                  <p className="mt-0.5 flex items-center gap-2 text-[13px] text-mute">
                    <span className="truncate">{p.headline?.split('·')[0].trim()}</span><span className="h-3 w-px bg-line" />
                    <Star className="h-3.5 w-3.5 fill-ink text-ink" /><span className="tabular-nums text-ink/80">{p.rating_avg.toFixed(2)}</span>
                  </p>
                </div>
                <ArrowUpRight className="h-4 w-4 text-mute opacity-0 transition group-hover:opacity-100" aria-label={t.viewProfile} />
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/talent" className={btn('outline', 'md', 'mt-2 w-full')}>{t.showMore}</Link>
      </Card>
    </div>
  );
}

export function ActionCards({ t }: { t: Dict }) {
  const items = [
    { title: t.browseProjects, text: t.browseProjectsD, cta: t.exploreProjects, href: '/jobs' },
    { title: t.expertAdvice, text: t.expertAdviceD, cta: t.findExperts, href: '/talent?minRating=4.8' },
    { title: t.newSkills, text: t.newSkillsD, cta: t.browseCategories, href: '/services' },
  ];
  return (
    <div className="grid gap-5 sm:grid-cols-3">
      {items.map((i) => (
        <Link key={i.title} href={i.href} className="group">
          <Card hover className="flex h-full flex-col p-6">
            <h3 className="text-[20px] font-semibold leading-snug tracking-tight text-ink">{i.title}</h3>
            <p className="mt-2 text-[14px] leading-relaxed text-mute">{i.text}</p>
            <span className="mt-auto flex items-center gap-2 pt-6 text-[14px] font-medium text-ink">
              {i.cta}<ArrowRight className="h-4 w-4 transition group-hover:translate-x-1 group-hover:text-brand" />
            </span>
          </Card>
        </Link>
      ))}
    </div>
  );
}

const CAT_IMG: Record<string, string> = {
  'web-development': '/img/c-dev.jpg', 'ui-ux-design': '/img/c-design.jpg', 'digital-marketing': '/img/c-marketing.jpg',
  writing: '/img/c-writing.jpg', 'video-editing': '/img/c-video.jpg', 'ai-automation': '/img/c-ai.jpg',
};
export const catName = (c: Category, lang: string) => (lang === 'uz' ? c.name_uz : lang === 'ru' ? c.name_ru : c.name_en);

export function CategoryShowcase({ t, cats, lang }: { t: Dict; cats: Category[]; lang: string }) {
  const show = cats.filter((c) => CAT_IMG[c.slug]);
  const order = ['web-development', 'ui-ux-design', 'digital-marketing', 'writing', 'video-editing', 'ai-automation'];
  show.sort((a, b) => order.indexOf(a.slug) - order.indexOf(b.slug));
  return (
    <Card className="p-6">
      <div className="flex items-end justify-between gap-4">
        <div><h3 className="text-[20px] font-semibold tracking-tight text-ink">{t.byCategory}</h3><p className="mt-1 text-[14px] text-mute">{t.newSkillsD}</p></div>
        <Link href="/talent" className="hidden shrink-0 text-[14px] font-medium text-brand hover:underline sm:block">{t.viewAll}</Link>
      </div>
      <ul className="no-scrollbar -mx-1 mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-1 sm:grid sm:grid-cols-3 sm:overflow-visible">
        {show.map((c) => (
          <li key={c.id} className="w-[58%] shrink-0 snap-start sm:w-auto">
            <Link href={`/jobs?cat=${c.id}`} className="group block">
              <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-line">
                <Image src={CAT_IMG[c.slug]} alt="" fill sizes="(min-width:640px) 22vw, 58vw" className="object-cover transition duration-500 group-hover:scale-[1.04]" />
                <span className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
                <span className="absolute bottom-3 left-3.5 right-3 text-[14.5px] font-semibold leading-tight text-white">{catName(c, lang)}</span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function ProCard({ t }: { t: Dict }) {
  return (
    <div className="relative isolate flex h-full min-h-[220px] flex-col overflow-hidden rounded-card bg-[linear-gradient(140deg,#0b4a3d_0%,#087F67_58%,#12A383_100%)] p-7 text-white shadow-card">
      <svg className="absolute -right-10 -top-10 -z-10 h-[260px] w-[260px] opacity-25" viewBox="0 0 200 200" aria-hidden>
        <circle cx="140" cy="60" r="90" fill="none" stroke="white" strokeWidth="1" /><circle cx="140" cy="60" r="60" fill="none" stroke="white" strokeWidth="1" />
      </svg>
      <p className="text-[24px] font-bold uppercase tracking-tight">{t.proTitle}</p>
      <p className="mt-2 max-w-[260px] text-[14px] leading-relaxed text-white/80">{t.proText}</p>
      <ul className="mb-6 mt-5 space-y-2 text-[13.5px] text-white/85">
        {['Highlighted profile in search', 'More active applications', 'Profile & proposal analytics'].map((x) => <li key={x} className="flex items-center gap-2"><span className="grid h-4 w-4 place-items-center rounded-full bg-white/20"><svg width="9" height="9" viewBox="0 0 10 10" aria-hidden><path d="M2 5.2 4 7l4-4.4" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round" /></svg></span>{x}</li>)}
      </ul>
      <Link href="/pricing" className="mt-auto inline-flex h-11 w-fit items-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-[#0b4a3d] transition hover:bg-white/90 active:scale-[.98]">
        {t.explorePlans}<ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}

export function JobCard({ job, t, compact }: { job: Job; t: Dict; compact?: boolean }) {
  const budget = job.pay_type === 'hourly' ? `${money(job.budget_min)}–${money(job.budget_max)}${t.perHour}` : `${money(job.budget_min)}–${money(job.budget_max)}`;
  return (
    <Link href={`/jobs/${job.id}`} className="group block">
      <Card hover className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-x-2 text-[12.5px] text-mute">
              <span>{ago(job.created_at)}</span><span>·</span><span>{job.pay_type === 'hourly' ? t.hourly : t.fixed}</span>
              <span>·</span><span className="capitalize">{job.experience}</span>
            </p>
            <h3 className="mt-1.5 text-[17px] font-semibold leading-snug tracking-tight text-ink group-hover:text-brand">{job.title}</h3>
          </div>
          <p className="shrink-0 text-right text-[15px] font-semibold tabular-nums text-ink">{budget}</p>
        </div>
        {!compact && <p className="mt-2.5 line-clamp-2 text-[14px] leading-relaxed text-mute">{job.description}</p>}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {job.skills.slice(0, 4).map((s) => <Badge key={s}>{s}</Badge>)}
          <span className="ml-auto flex items-center gap-3 text-[12.5px] text-mute">
            <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{job.is_remote ? t.remote : job.location}</span>
            <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{job.applications_count} {t.proposals.toLowerCase()}</span>
          </span>
        </div>
      </Card>
    </Link>
  );
}

export function TalentCard({ p, t }: { p: Talent; t: Dict }) {
  const av = { available: ['green', 'Available'], limited: ['amber', 'Limited'], unavailable: ['gray', 'Unavailable'] }[p.availability] as ['green' | 'amber' | 'gray', string];
  return (
    <Card hover className="flex h-full flex-col p-5">
      <div className="flex items-start gap-3.5">
        <Avatar src={p.avatar_url} name={p.full_name} size={56} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[16px] font-semibold text-ink">{p.full_name}</p>
          <p className="truncate text-[13.5px] text-mute">{p.headline}</p>
          <p className="mt-1 flex items-center gap-1.5 text-[13px] text-ink/80"><Star className="h-3.5 w-3.5 fill-ink text-ink" />{p.rating_avg.toFixed(2)} <span className="text-mute">({p.rating_count})</span> · <span className="text-mute">{p.country}</span></p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-1.5">{(p.skills ?? []).slice(0, 4).map((s) => <Badge key={s}>{s}</Badge>)}</div>
      <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-4 mt-5">
        <div><p className="text-[15px] font-semibold tabular-nums text-ink">{p.hourly_rate ? money(p.hourly_rate) : '—'}<span className="text-[13px] font-normal text-mute">{t.perHour}</span></p>
          <p className="text-[12px] text-mute">{p.completed_count} {t.projectsDone}</p></div>
        <Badge tone={av[0]}>{av[1]}</Badge>
      </div>
      <Link href={`/talent/${p.username}`} className={btn('outline', 'sm', 'mt-4 w-full')}>{t.viewProfile}</Link>
    </Card>
  );
}
