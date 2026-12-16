'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createContext, useContext, useEffect, useRef, useState, useTransition } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Compass, Briefcase, Users, Package, ListChecks, FolderKanban, FileText, Bookmark, Settings, LifeBuoy, LogOut,
  Search, Bell, Plus, Menu, X, Settings2, ArrowLeftRight, Globe, LogIn,
} from 'lucide-react';
import { Logo } from './logo';
import { Avatar, btn } from './ui';
import { useI18n, setLang } from '@/lib/i18n/client';
import { LANGS, type Dict } from '@/lib/i18n/dict';
import { useToast } from './ui/toast';
import { logoutAction, markNotificationsReadAction, switchModeAction } from '@/lib/actions';
import type { Notification } from '@/lib/types';
import { ago, cn } from '@/lib/utils';

export type ShellUser = { full_name: string; username: string; avatar_url: string | null; intent: string; active_mode: 'freelancer' | 'client' } | null;

const NAV = (t: Dict) => [
  { group: t.nav_main, items: [
    { href: '/dashboard', label: t.discover, icon: Compass, exact: true },
    { href: '/jobs', label: t.findJobs, icon: Briefcase },
    { href: '/talent', label: t.findTalent, icon: Users },
    { href: '/services', label: t.services, icon: Package },
    { href: '/tasks', label: t.microtasks, icon: ListChecks },
  ]},
  { group: t.nav_workspace, items: [
    { href: '/dashboard/jobs', label: t.myJobs, icon: FolderKanban },
    { href: '/dashboard/applications', label: t.applications, icon: FileText },
    { href: '/dashboard/saved', label: t.saved, icon: Bookmark },
  ]},
  { group: t.nav_account, items: [
    { href: '/dashboard/settings', label: t.settings, icon: Settings },
    { href: '/help', label: t.helpCenter, icon: LifeBuoy },
  ]},
];

function NavList({ onNav }: { onNav?: () => void }) {
  const { t } = useI18n();
  const path = usePathname();
  return (
    <nav aria-label="Main" className="space-y-6">
      {NAV(t).map((g) => (
        <div key={g.group}>
          <p className="mb-2 px-3 text-[11px] font-medium uppercase tracking-[.08em] text-mute/80">{g.group}</p>
          <ul className="space-y-1">
            {g.items.map(({ href, label, icon: Icon, exact }) => {
              const active = exact ? path === href : path === href || path.startsWith(href + '/');
              return (
                <li key={href}>
                  <Link href={href} onClick={onNav} aria-current={active ? 'page' : undefined}
                    className={cn('group relative flex h-11 items-center gap-3 rounded-xl px-3 text-[14.5px] transition-colors',
                      active ? 'text-white' : 'text-ink/80 hover:bg-black/[.04] hover:text-ink')}>
                    {active && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-xl bg-dark" transition={{ type: 'spring', damping: 30, stiffness: 380 }} />}
                    <Icon className="relative h-[18px] w-[18px]" strokeWidth={1.8} />
                    <span className="relative">{label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function UserBlock({ me }: { me: ShellUser }) {
  const { t } = useI18n();
  if (!me) return (
    <div className="space-y-2">
      <Link href="/login" className={btn('outline', 'md', 'w-full')}><LogIn className="h-4 w-4" />{t.login}</Link>
      <Link href="/register" className={btn('dark', 'md', 'w-full')}>{t.register}</Link>
    </div>
  );
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3 px-1">
        <Avatar src={me.avatar_url} name={me.full_name} size={42} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[14.5px] font-semibold text-ink">{me.full_name}</p>
          <span className="mt-0.5 inline-block rounded-md bg-work px-1.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-wide text-mute">
            {me.active_mode === 'client' ? t.modeC : t.modeF}
          </span>
        </div>
      </div>
      <div className="flex items-center gap-1 rounded-2xl bg-work p-1">
        <Link href="/dashboard/settings" aria-label={t.settings} className="grid h-10 w-10 place-items-center rounded-xl text-ink/70 hover:bg-white"><Settings2 className="h-[18px] w-[18px]" /></Link>
        <form action={logoutAction} className="flex-1">
          <button className="flex h-10 w-full items-center justify-center gap-2 rounded-xl text-[14px] text-ink/80 hover:bg-white"><LogOut className="h-4 w-4" />{t.logout}</button>
        </form>
      </div>
    </div>
  );
}

export function Sidebar({ me }: { me: ShellUser }) {
  return (
    <div className="hidden w-[264px] shrink-0 border-r border-line/70 bg-white lg:block">
    <aside className="sticky top-0 flex h-dvh flex-col px-5 py-7">
      <div className="px-2"><Logo href="/dashboard" /></div>
      <div className="mt-9 flex-1 overflow-y-auto pr-1"><NavList /></div>
      <div className="mt-6 border-t border-line pt-5"><UserBlock me={me} /></div>
    </aside>
    </div>
  );
}

function useOutside(ref: React.RefObject<HTMLElement>, close: () => void) {
  useEffect(() => {
    const h = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && close();
    const k = (e: KeyboardEvent) => e.key === 'Escape' && close();
    document.addEventListener('mousedown', h); document.addEventListener('keydown', k);
    return () => { document.removeEventListener('mousedown', h); document.removeEventListener('keydown', k); };
  }, [ref, close]);
}

const drop = { initial: { opacity: 0, y: -6, scale: .98 }, animate: { opacity: 1, y: 0, scale: 1 }, exit: { opacity: 0, y: -4 }, transition: { duration: .16 } };

function Notifications({ items }: { items: Notification[] }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [list, setList] = useState(items);
  const ref = useRef<HTMLDivElement>(null);
  useOutside(ref, () => setOpen(false));
  const unread = list.filter((n) => !n.read_at).length;
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen((v) => !v)} aria-label={t.notifications} aria-expanded={open}
        className="relative grid h-11 w-11 place-items-center rounded-xl border border-line bg-white text-ink/80 transition hover:border-ink/20">
        <Bell className="h-[18px] w-[18px]" />
        {unread > 0 && <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-brand ring-2 ring-white" />}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div {...drop} className="absolute right-0 top-[52px] z-50 w-[min(360px,calc(100vw-32px))] rounded-2xl border border-line bg-white p-2 shadow-lift">
            <div className="flex items-center justify-between px-3 py-2">
              <p className="font-semibold text-ink">{t.notifications}</p>
              {unread > 0 && <button className="text-[13px] font-medium text-brand hover:underline" onClick={async () => {
                const r = await markNotificationsReadAction(); if (r.ok) setList((l) => l.map((n) => ({ ...n, read_at: n.read_at ?? new Date().toISOString() })));
              }}>{t.markAllRead}</button>}
            </div>
            {list.length === 0 ? <p className="px-3 pb-4 pt-2 text-sm text-mute">{t.noNotifications}</p> : (
              <ul className="max-h-[360px] overflow-y-auto">
                {list.map((n) => (
                  <li key={n.id}>
                    <Link href={n.link ?? '#'} onClick={() => setOpen(false)} className="flex gap-3 rounded-xl px-3 py-2.5 hover:bg-work">
                      <span className={cn('mt-1.5 h-2 w-2 shrink-0 rounded-full', n.read_at ? 'bg-transparent' : 'bg-brand')} />
                      <span className="min-w-0 flex-1"><span className="block text-sm text-ink">{n.title}</span><span className="text-xs text-mute">{ago(n.created_at)}</span></span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ProfileMenu({ me }: { me: NonNullable<ShellUser> }) {
  const { t, lang } = useI18n();
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const toast = useToast();
  const router = useRouter();
  const ref = useRef<HTMLDivElement>(null);
  useOutside(ref, () => setOpen(false));
  const other = me.active_mode === 'client' ? 'freelancer' : 'client';
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen((v) => !v)} aria-label={t.profileMenu} aria-expanded={open} className="rounded-full ring-offset-2 transition hover:ring-2 hover:ring-line">
        <Avatar src={me.avatar_url} name={me.full_name} size={44} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div {...drop} className="absolute right-0 top-[54px] z-50 w-64 rounded-2xl border border-line bg-white p-2 shadow-lift">
            <div className="px-3 py-2.5"><p className="font-semibold text-ink">{me.full_name}</p><p className="text-[13px] text-mute">@{me.username}</p></div>
            <div className="my-1 h-px bg-line" />
            <Link href={`/talent/${me.username}`} onClick={() => setOpen(false)} className="flex h-10 items-center gap-3 rounded-xl px-3 text-sm hover:bg-work"><Users className="h-4 w-4 text-mute" />{t.publicProfile}</Link>
            {me.intent === 'both' && (
              <button disabled={pending} onClick={() => start(async () => { const r = await switchModeAction(other); if (r.ok) { toast(`${t.switchMode}: ${other === 'client' ? t.modeC : t.modeF}`); router.refresh(); } else toast(r.error!, 'err'); setOpen(false); })}
                className="flex h-10 w-full items-center gap-3 rounded-xl px-3 text-sm hover:bg-work"><ArrowLeftRight className="h-4 w-4 text-mute" />{t.switchMode} → {other === 'client' ? t.modeC : t.modeF}</button>
            )}
            <div className="flex h-10 items-center gap-3 px-3 text-sm"><Globe className="h-4 w-4 text-mute" />
              <div className="flex gap-1">{LANGS.map((l) => <button key={l.code} onClick={() => setLang(l.code)} className={cn('rounded-lg px-2 py-1 text-xs font-medium', l.code === lang ? 'bg-dark text-white' : 'text-mute hover:bg-work')}>{l.code.toUpperCase()}</button>)}</div>
            </div>
            <div className="my-1 h-px bg-line" />
            <form action={logoutAction}><button className="flex h-10 w-full items-center gap-3 rounded-xl px-3 text-sm text-red-600 hover:bg-red-50"><LogOut className="h-4 w-4" />{t.logout}</button></form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** EN / UZ / RU switch — saves a cookie and reloads so server pages render in the new language. */
export function LangSwitch({ className, full, dark }: { className?: string; full?: boolean; dark?: boolean }) {
  const { lang, t } = useI18n();
  return (
    <div role="group" aria-label={t.language_l} className={cn('items-center gap-0.5 rounded-xl border p-1', dark ? 'border-white/15 bg-white/5' : 'border-line bg-white', full && 'w-full', className)}>
      {LANGS.map((l) => (
        <button key={l.code} onClick={() => l.code !== lang && setLang(l.code)} aria-pressed={l.code === lang} title={l.label}
          className={cn('h-9 rounded-lg px-2.5 text-xs font-semibold transition', full && 'flex-1', l.code === lang ? 'bg-dark text-white' : 'text-mute hover:text-ink')}>
          {l.code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

export function Topbar({ me, notifications, title, icon }: { me: ShellUser; notifications: Notification[]; title?: string; icon?: React.ReactNode }) {
  const { t, lang } = useI18n();
  const router = useRouter();
  const [q, setQ] = useState('');
  const [menu, setMenu] = useState(false);
  const path = usePathname();
  useEffect(() => setMenu(false), [path]);
  return (
    <>
      <header className="flex flex-wrap items-center gap-3 pb-6">
        <button className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-white lg:hidden" aria-label={t.openMenu} onClick={() => setMenu(true)}><Menu className="h-5 w-5" /></button>
        {title && <h1 className="mr-auto hidden items-center gap-2.5 whitespace-nowrap text-[28px] font-semibold tracking-tight text-ink md:flex xl:text-[30px]">{icon}{title}</h1>}
        <div className="ml-auto flex flex-1 items-center justify-end gap-2.5 md:flex-none">
          <form role="search" className="relative flex-1 md:w-[220px] md:flex-none xl:w-[300px]" onSubmit={(e) => { e.preventDefault(); if (q.trim()) router.push(`/search?q=${encodeURIComponent(q.trim())}`); }}>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-[17px] w-[17px] -translate-y-1/2 text-mute" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.searchPh} aria-label={t.search}
              className="h-11 w-full rounded-xl border border-line bg-white pl-10 pr-3 text-[15px] placeholder:text-mute/80 focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/10" />
          </form>
          {me && <Notifications items={notifications} />}
          <Link href={me ? '/dashboard/jobs/new' : '/login?next=/dashboard/jobs/new'} className={btn('dark', 'md', 'hidden sm:inline-flex')}><Plus className="h-4 w-4" />{t.postJob}</Link>
          <LangSwitch className="hidden sm:flex" />
          {me && <ProfileMenu me={me} />}
        </div>
      </header>
      <AnimatePresence>
        {menu && (
          <motion.div className="fixed inset-0 z-[80] bg-dark/40 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMenu(false)}>
            <motion.aside initial={{ x: -320 }} animate={{ x: 0 }} exit={{ x: -320 }} transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()} className="flex h-full w-[290px] flex-col bg-white px-5 py-6">
              <div className="flex items-center justify-between px-2"><Logo href="/dashboard" /><button aria-label={t.closeMenu} onClick={() => setMenu(false)} className="rounded-xl p-2 hover:bg-black/5"><X className="h-5 w-5" /></button></div>
              <Link href={me ? '/dashboard/jobs/new' : '/login'} className={btn('brand', 'md', 'mt-6 w-full')}><Plus className="h-4 w-4" />{t.postJob}</Link>
              <LangSwitch className="mt-4 flex" full />
              <div className="mt-6 flex-1 overflow-y-auto"><NavList onNav={() => setMenu(false)} /></div>
              <div className="mt-4 border-t border-line pt-4"><UserBlock me={me} /></div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export function MobileTabs() {
  const { t } = useI18n();
  const path = usePathname();
  const tabs = [
    { href: '/dashboard', label: t.discover, icon: Compass, exact: true }, { href: '/jobs', label: t.findJobs, icon: Briefcase },
    { href: '/talent', label: t.findTalent, icon: Users }, { href: '/dashboard/saved', label: t.saved, icon: Bookmark },
  ];
  return (
    <nav aria-label="Quick" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
      <ul className="grid grid-cols-4">
        {tabs.map(({ href, label, icon: Icon, exact }) => {
          const on = exact ? path === href : path.startsWith(href);
          return (
            <li key={href}><Link href={href} className={cn('flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium', on ? 'text-brand' : 'text-mute')}>
              <Icon className="h-5 w-5" strokeWidth={on ? 2.2 : 1.8} /><span className="max-w-[80px] truncate">{label}</span></Link></li>
          );
        })}
      </ul>
    </nav>
  );
}

const ShellCtx = createContext<{ me: ShellUser; notifications: Notification[]; demo: boolean }>({ me: null, notifications: [], demo: false });
export function ShellProvider({ value, children }: { value: { me: ShellUser; notifications: Notification[]; demo: boolean }; children: React.ReactNode }) {
  return <ShellCtx.Provider value={value}>{children}</ShellCtx.Provider>;
}
export const useShell = () => useContext(ShellCtx);
/** Page-level top bar: title on the left, search / notifications / post job / profile on the right. */
export function Top({ title, icon }: { title?: string; icon?: React.ReactNode }) {
  const { me, notifications } = useShell();
  return <Topbar me={me} notifications={notifications} title={title} icon={icon} />;
}
export function DemoBanner() {
  const { demo } = useShell();
  const { t } = useI18n();
  if (!demo) return null;
  return <div role="note" className="mb-5 flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-[13px] text-amber-800"><span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />{t.demoBanner}</div>;
}
