import 'server-only';
import { supabaseServer } from './supabase/server';
import { demoCategories, demoJobs, demoServices, demoTalent, demoTasks } from './demo';
import type { Application, Category, Job, Microtask, Notification, Service, Talent } from './types';
import { getLang } from './i18n/server';
import { demoDurationT, demoHeadlineT, demoJobT, demoPlaceT, demoServiceT, demoTaskT } from './demo-i18n';

// Demo content in the visitor's language (demo mode only).
const L = () => { const l = getLang(); return l === 'en' ? null : l; };
const place = (v: string | null) => { const l = L(); return v && l ? demoPlaceT[l][v] ?? v : v; };
const dJobs = (): Job[] => { const l = L(); return demoJobs.map((j) => !l ? j : { ...j, title: demoJobT[l][j.id]?.[0] ?? j.title, description: demoJobT[l][j.id]?.[1] ?? j.description, duration: j.duration ? demoDurationT[l][j.duration] ?? j.duration : null, location: place(j.location), client: j.client ? { ...j.client, country: place(j.client.country) } : null }); };
const dTalent = (): Talent[] => { const l = L(); return demoTalent.map((t) => !l ? t : { ...t, headline: demoHeadlineT[l][t.user_id] ?? t.headline, country: place(t.country) }); };
const dServices = (): Service[] => { const l = L(); return demoServices.map((x) => !l ? x : { ...x, title: demoServiceT[l][x.id] ?? x.title }); };
const dTasks = (): Microtask[] => { const l = L(); return demoTasks.map((k) => !l ? k : { ...k, title: demoTaskT[l][k.id]?.[0] ?? k.title, requirements: demoTaskT[l][k.id]?.[1] ?? k.requirements }); };

export const PAGE_SIZE = 12;
const sb = () => supabaseServer();

export async function getCategories(): Promise<Category[]> {
  const c = sb();
  if (!c) return demoCategories;
  const { data } = await c.from('categories').select('*').eq('is_active', true).order('sort');
  return data ?? [];
}

export type JobFilters = { q?: string; cat?: string; level?: string; type?: string; sort?: string; page?: number };
export async function searchJobs(f: JobFilters): Promise<{ items: Job[]; total: number }> {
  const page = Math.max(1, f.page ?? 1);
  const c = sb();
  if (!c) {
    let list = dJobs().filter((j) =>
      (!f.q || (j.title + ' ' + j.description + ' ' + j.skills.join(' ')).toLowerCase().includes(f.q.toLowerCase())) &&
      (!f.cat || String(j.category_id) === f.cat) && (!f.level || j.experience === f.level) && (!f.type || j.pay_type === f.type));
    if (f.sort === 'budget') list = [...list].sort((a, b) => b.budget_max - a.budget_max);
    return { items: list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), total: list.length };
  }
  let q = c.from('jobs').select('*, client:profiles!jobs_client_id_fkey(full_name,username,avatar_url,country)', { count: 'exact' })
    .eq('status', 'open').eq('is_removed', false);
  if (f.q) q = q.textSearch('search', f.q, { type: 'websearch', config: 'simple' });
  if (f.cat) q = q.eq('category_id', Number(f.cat));
  if (f.level) q = q.eq('experience', f.level);
  if (f.type) q = q.eq('pay_type', f.type);
  q = f.sort === 'budget' ? q.order('budget_max', { ascending: false }) : q.order('created_at', { ascending: false });
  const { data, count } = await q.range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  return { items: (data as Job[]) ?? [], total: count ?? 0 };
}

export async function getJob(id: string): Promise<Job | null> {
  const c = sb();
  if (!c) return dJobs().find((j) => j.id === id) ?? null;
  const { data } = await c.from('jobs').select('*, client:profiles!jobs_client_id_fkey(full_name,username,avatar_url,country)').eq('id', id).maybeSingle();
  return (data as Job) ?? null;
}

export async function myApplicationFor(jobId: string, userId?: string) {
  const c = sb();
  if (!c || !userId) return null;
  const { data } = await c.from('job_applications').select('id,status').eq('job_id', jobId).eq('freelancer_id', userId).maybeSingle();
  return data;
}

export type TalentFilters = { q?: string; country?: string; avail?: string; maxRate?: string; minRating?: string; page?: number };
export async function searchTalent(f: TalentFilters): Promise<{ items: Talent[]; total: number }> {
  const page = Math.max(1, f.page ?? 1);
  const c = sb();
  if (!c) {
    const list = dTalent().filter((t) =>
      (!f.q || (t.full_name + t.headline + (t.skills ?? []).join(' ')).toLowerCase().includes(f.q.toLowerCase())) &&
      (!f.country || (t.country ?? '').toLowerCase().includes(f.country.toLowerCase())) && (!f.avail || t.availability === f.avail) &&
      (!f.maxRate || (t.hourly_rate ?? 0) <= Number(f.maxRate)) && (!f.minRating || t.rating_avg >= Number(f.minRating)));
    return { items: list, total: list.length };
  }
  let q = c.from('profiles').select('user_id,username,full_name,headline,avatar_url,country,languages,hourly_rate,availability,rating_avg,rating_count,completed_count', { count: 'exact' })
    .eq('is_public', true).in('intent', ['freelancer', 'both']);
  if (f.q) q = q.textSearch('search', f.q, { type: 'websearch', config: 'simple' });
  if (f.country) q = q.eq('country', f.country);
  if (f.avail) q = q.eq('availability', f.avail);
  if (f.maxRate) q = q.lte('hourly_rate', Number(f.maxRate));
  if (f.minRating) q = q.gte('rating_avg', Number(f.minRating));
  const { data, count } = await q.order('rating_avg', { ascending: false }).range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  return { items: (data as Talent[]) ?? [], total: count ?? 0 };
}

export async function getTalent(username: string): Promise<Talent | null> {
  const c = sb();
  if (!c) return dTalent().find((t) => t.username === username) ?? null;
  const { data } = await c.from('profiles').select('*, user_skills(skills(name))').eq('username', username).maybeSingle();
  if (!data) return null;
  const skills = ((data as any).user_skills ?? []).map((s: any) => s.skills?.name).filter(Boolean);
  return { ...(data as Talent), skills };
}

export async function getServices(q?: string, cat?: string): Promise<Service[]> {
  const c = sb();
  if (!c) return dServices().filter((s) => (!q || s.title.toLowerCase().includes(q.toLowerCase())) && (!cat || String(s.category_id) === cat));
  let query = c.from('services').select('*, seller:profiles!services_seller_id_fkey(full_name,username,avatar_url), service_packages(price,delivery_days,tier)').eq('status', 'active');
  if (q) query = query.textSearch('search', q, { type: 'websearch', config: 'simple' });
  if (cat) query = query.eq('category_id', Number(cat));
  const { data } = await query.order('orders_count', { ascending: false }).limit(48);
  return (data ?? []).map((s: any) => {
    const basic = (s.service_packages ?? []).sort((a: any, b: any) => a.price - b.price)[0];
    return { ...s, price_from: basic?.price ?? 0, delivery_days: basic?.delivery_days ?? 0 };
  });
}

export async function getTasks(cat?: string): Promise<Microtask[]> {
  const c = sb();
  if (!c) return dTasks().filter((t) => !cat || String(t.category_id) === cat);
  let q = c.from('microtasks').select('*').eq('status', 'published').gt('deadline', new Date().toISOString());
  if (cat) q = q.eq('category_id', Number(cat));
  const { data } = await q.order('created_at', { ascending: false }).limit(60);
  return (data as Microtask[]) ?? [];
}
export async function getTask(id: string): Promise<Microtask | null> {
  const c = sb();
  if (!c) return dTasks().find((t) => t.id === id) ?? null;
  const { data } = await c.from('microtasks').select('*').eq('id', id).maybeSingle();
  return (data as Microtask) ?? null;
}

export type Me = { id: string; email: string; full_name: string; username: string; avatar_url: string | null; intent: string; active_mode: 'freelancer' | 'client'; role: string; headline: string | null; about: string | null; country: string | null; languages: string[]; hourly_rate: number | null; availability: string; onboarding_step: number; is_public: boolean; preferred_language: string };
export async function getMe(): Promise<Me | null> {
  const c = sb();
  if (!c) return null;
  const { data: { user } } = await c.auth.getUser();
  if (!user) return null;
  const [{ data: p }, { data: u }] = await Promise.all([
    c.from('profiles').select('*').eq('user_id', user.id).single(),
    c.from('users').select('role').eq('id', user.id).single(),
  ]);
  return p ? { ...(p as any), id: user.id, email: user.email!, role: u?.role ?? 'user' } : null;
}

export function profileCompletion(m: Partial<Me> & { skillsCount?: number }) {
  const checks = [!!m.avatar_url, !!m.headline, (m.about?.length ?? 0) > 80, (m.skillsCount ?? 0) > 0, (m.languages?.length ?? 0) > 0, !!m.hourly_rate, !!m.country];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

export async function getDashboardStats(userId?: string) {
  const c = sb();
  if (!c || !userId) return null; // demo mode renders an empty-state, never invented numbers
  const [apps, projects, done, ledger] = await Promise.all([
    c.from('job_applications').select('id', { count: 'exact', head: true }).eq('freelancer_id', userId).in('status', ['pending', 'under_review', 'shortlisted']),
    c.from('projects').select('id', { count: 'exact', head: true }).or(`client_id.eq.${userId},freelancer_id.eq.${userId}`).in('status', ['active', 'in_progress', 'under_review', 'revision']),
    c.from('projects').select('id', { count: 'exact', head: true }).or(`client_id.eq.${userId},freelancer_id.eq.${userId}`).eq('status', 'completed'),
    c.from('user_balances').select('available,pending').eq('user_id', userId).maybeSingle(),
  ]);
  return { pending: apps.count ?? 0, active: projects.count ?? 0, completed: done.count ?? 0, available: Number(ledger.data?.available ?? 0), pendingBalance: Number(ledger.data?.pending ?? 0) };
}

export async function getMyApplications(userId: string): Promise<Application[]> {
  const c = sb();
  if (!c) return [];
  const { data } = await c.from('job_applications').select('*, job:jobs(id,title,currency,status)').eq('freelancer_id', userId).order('created_at', { ascending: false });
  return (data as Application[]) ?? [];
}

export async function getMyJobs(userId: string) {
  const c = sb();
  if (!c) return [];
  const { data } = await c.from('jobs').select('*').eq('client_id', userId).order('created_at', { ascending: false });
  return (data as Job[]) ?? [];
}

export async function getApplicants(jobId: string): Promise<Application[]> {
  const c = sb();
  if (!c) return [];
  const { data } = await c.from('job_applications')
    .select('*, freelancer:profiles!job_applications_freelancer_id_fkey(user_id,username,full_name,headline,avatar_url,country,rating_avg,rating_count,completed_count,hourly_rate,availability,languages)')
    .eq('job_id', jobId).order('created_at');
  return (data as Application[]) ?? [];
}

export async function getNotifications(): Promise<Notification[]> {
  const c = sb();
  if (!c) return [];
  const { data } = await c.from('notifications').select('*').order('created_at', { ascending: false }).limit(20);
  return (data as Notification[]) ?? [];
}

export async function getSaved(userId: string) {
  const c = sb();
  if (!c) return { jobs: [] as Job[], talent: [] as Talent[], services: [] as Service[] };
  const { data } = await c.from('saved_items').select('kind,item_id').eq('user_id', userId);
  const ids = (k: string) => (data ?? []).filter((r) => r.kind === k).map((r) => r.item_id);
  const [jobs, talent] = await Promise.all([
    ids('job').length ? c.from('jobs').select('*').in('id', ids('job')) : Promise.resolve({ data: [] }),
    ids('freelancer').length ? c.from('profiles').select('*').in('user_id', ids('freelancer')) : Promise.resolve({ data: [] }),
  ]);
  return { jobs: (jobs.data as Job[]) ?? [], talent: (talent.data as Talent[]) ?? [], services: [] as Service[] };
}

export async function getEditableProfile() {
  const c = sb();
  const me = await getMe();
  if (!c || !me) return null;
  const { data } = await c.from('user_skills').select('skills(name)').eq('user_id', me.id);
  const skills = (data ?? []).map((r: any) => r.skills?.name).filter(Boolean) as string[];
  return { ...me, skills } as any;
}
