'use server';
import { z } from 'zod';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createClient } from '@supabase/supabase-js';
import { supabaseServer } from './supabase/server';
import { SUPABASE_URL } from './supabase/config';
import { getDict, getLang } from './i18n/server';

export type ActionResult = { ok: boolean; error?: string; fieldErrors?: Record<string, string[]>; data?: unknown };
const demo = (): ActionResult => ({ ok: false, error: getDict().demoAction });
const fail = (e: unknown): ActionResult => ({ ok: false, error: e instanceof Error ? e.message : String((e as any)?.message ?? e) });
import { headers } from 'next/headers';
// Public site URL for email links: explicit env, else the request's own origin (works on Vercel without config).
const site = () => {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  const h = headers();
  const host = h.get('x-forwarded-host') ?? h.get('host');
  return host ? `${h.get('x-forwarded-proto') ?? 'https'}://${host}` : 'http://localhost:3000';
};

async function authed() {
  const sb = supabaseServer();
  if (!sb) return { sb: null, user: null } as const;
  const { data: { user } } = await sb.auth.getUser();
  return { sb, user } as const;
}

// ───────────── Auth ─────────────
const registerSchema = z.object({
  full_name: z.string().trim().min(2).max(80),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8),
  intent: z.enum(['freelancer', 'client', 'both']).default('both'),
});
/** Builds a free username from the email, e.g. "zafar.m@x.com" → "zafar_m", "zafar_m2". */
async function freeUsername(sb: NonNullable<ReturnType<typeof supabaseServer>>, email: string) {
  const base = (email.split('@')[0].toLowerCase().replace(/[^a-z0-9_]/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '') || 'user').slice(0, 24).padEnd(3, '0');
  for (let i = 0; i < 6; i++) {
    const name = i === 0 ? base : `${base}${Math.floor(Math.random() * 9000 + 100)}`;
    const { data } = await sb.from('profiles').select('user_id').eq('username', name).maybeSingle();
    if (!data) return name;
  }
  return `user_${Date.now().toString(36)}`;
}
export async function registerAction(input: z.input<typeof registerSchema>): Promise<ActionResult> {
  const p = registerSchema.safeParse(input);
  if (!p.success) return { ok: false, fieldErrors: p.error.flatten().fieldErrors };
  const sb = supabaseServer();
  if (!sb) return demo();
  const t = getDict();
  const { email, password, full_name, intent } = p.data;
  const username = await freeUsername(sb, email);
  const { data, error } = await sb.auth.signUp({
    email, password,
    options: { data: { full_name, username, intent, language: getLang() }, emailRedirectTo: `${site()}/auth/callback?next=/onboarding` },
  });
  if (error) {
    if (/already|registered|exists/i.test(error.message)) return { ok: false, error: t.emailExists };
    if (/password/i.test(error.message)) return { ok: false, fieldErrors: { password: [t.v_pw10] } };
    return fail(error);
  }
  // Supabase returns an empty identities list when the email is already taken (anti-enumeration).
  if (data.user && data.user.identities?.length === 0) return { ok: false, error: t.emailExists };
  // With email confirmation off, the user is signed in right away.
  return { ok: true, data: data.session ? '/onboarding' : `/verify-email?email=${encodeURIComponent(email)}` };
}

export async function loginAction(input: { email: string; password: string; next?: string }): Promise<ActionResult> {
  const t = getDict();
  const p = z.object({ email: z.string().trim().toLowerCase().email(), password: z.string().min(1) }).safeParse(input);
  if (!p.success) return { ok: false, error: t.enterLogin };
  const sb = supabaseServer();
  if (!sb) return demo();
  const { error } = await sb.auth.signInWithPassword(p.data);
  if (error) {
    if (/confirm/i.test(error.message)) return { ok: false, error: t.verifyFirst };
    if (/rate|too many/i.test(error.message)) return { ok: false, error: t.tooMany };
    return { ok: false, error: t.wrongLogin };
  }
  return { ok: true, data: input.next?.startsWith('/') && !input.next.startsWith('//') ? input.next : '/dashboard' };
}

export async function forgotAction(email: string): Promise<ActionResult> {
  if (!z.string().email().safeParse(email).success) return { ok: false, error: getDict().v_email };
  const sb = supabaseServer();
  if (!sb) return demo();
  await sb.auth.resetPasswordForEmail(email, { redirectTo: `${site()}/auth/callback?next=/reset-password` });
  return { ok: true }; // same answer whether or not the email exists
}

export async function resetPasswordAction(password: string): Promise<ActionResult> {
  if (password.length < 8) return { ok: false, error: getDict().v_pw10 };
  const { sb, user } = await authed();
  if (!sb) return demo();
  if (!user) return { ok: false, error: 'Reset link expired. Request a new one.' };
  const { error } = await sb.auth.updateUser({ password });
  return error ? fail(error) : { ok: true };
}

export async function logoutAction() {
  const sb = supabaseServer();
  await sb?.auth.signOut();
  redirect('/');
}

// ───────────── Profile ─────────────
const profileSchema = z.object({
  full_name: z.string().trim().min(2).max(80).optional(),
  headline: z.string().trim().max(120).optional(),
  about: z.string().trim().max(4000).optional(),
  country: z.string().max(60).optional(),
  languages: z.array(z.string().max(30)).max(10).optional(),
  hourly_rate: z.coerce.number().min(0).max(1000).nullable().optional(),
  availability: z.enum(['available', 'limited', 'unavailable']).optional(),
  is_public: z.boolean().optional(),
  preferred_language: z.enum(['en', 'uz', 'ru']).optional(),
  onboarding_step: z.number().int().min(0).max(9).optional(),
  avatar_url: z.string().url().nullable().optional(),
  experience: z.array(z.object({ title: z.string().max(80), org: z.string().max(80), years: z.string().max(20) })).max(10).optional(),
});
export async function updateProfileAction(input: z.infer<typeof profileSchema>): Promise<ActionResult> {
  const p = profileSchema.safeParse(input);
  if (!p.success) return { ok: false, fieldErrors: p.error.flatten().fieldErrors };
  const { sb, user } = await authed();
  if (!sb) return demo();
  if (!user) return { ok: false, error: getDict().loginFirst };
  const { error } = await sb.from('profiles').update(p.data).eq('user_id', user.id);
  if (error) return fail(error);
  revalidatePath('/', 'layout');
  return { ok: true };
}

export async function setSkillsAction(names: string[]): Promise<ActionResult> {
  const p = z.array(z.string().trim().min(1).max(40)).max(20).safeParse(names);
  if (!p.success) return { ok: false, error: 'Up to 20 skills.' };
  const { sb, user } = await authed();
  if (!sb) return demo();
  if (!user) return { ok: false, error: getDict().loginFirst };
  const { data: skills } = await sb.from('skills').select('id,name').in('name', p.data);
  await sb.from('user_skills').delete().eq('user_id', user.id);
  if (skills?.length) await sb.from('user_skills').insert(skills.map((s) => ({ user_id: user.id, skill_id: s.id })));
  return { ok: true };
}

export async function switchModeAction(mode: 'freelancer' | 'client'): Promise<ActionResult> {
  const { sb, user } = await authed();
  if (!sb) return demo();
  if (!user) return { ok: false, error: getDict().loginFirst };
  await sb.from('profiles').update({ active_mode: mode }).eq('user_id', user.id);
  revalidatePath('/', 'layout');
  return { ok: true };
}

/** Deletes the auth user (cascades to all owned rows). Needs the service-role key, used only here on the server. */
export async function deleteAccountAction(confirm: string): Promise<ActionResult> {
  if (confirm !== 'DELETE') return { ok: false, error: 'Type DELETE to confirm.' };
  const { sb, user } = await authed();
  if (!sb) return demo();
  if (!user) return { ok: false, error: getDict().loginFirst };
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) return { ok: false, error: 'Account deletion is not configured on the server.' };
  const admin = createClient(SUPABASE_URL, key, { auth: { persistSession: false } });
  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) return fail(error);
  await sb.auth.signOut();
  return { ok: true };
}

// ───────────── Jobs ─────────────
const jobSchema = z.object({
  title: z.string().trim().min(8).max(140),
  description: z.string().trim().min(30).max(10000),
  category_id: z.coerce.number().int().positive(),
  skills: z.array(z.string().trim().max(40)).max(15),
  pay_type: z.enum(['fixed', 'hourly']),
  budget_min: z.coerce.number().positive(),
  budget_max: z.coerce.number().positive(),
  deadline: z.string().optional().nullable(),
  experience: z.enum(['entry', 'intermediate', 'expert']),
  duration: z.string().max(40).optional(),
  is_remote: z.boolean(),
  location: z.string().max(80).optional().nullable(),
}).refine((v) => v.budget_max >= v.budget_min, { path: ['budget_max'], message: 'Must be ≥ minimum' });

export async function createJobAction(input: z.infer<typeof jobSchema>): Promise<ActionResult> {
  const p = jobSchema.safeParse(input);
  if (!p.success) return { ok: false, fieldErrors: p.error.flatten().fieldErrors };
  const { sb, user } = await authed();
  if (!sb) return demo();
  if (!user) return { ok: false, error: getDict().loginFirst };
  const { data, error } = await sb.from('jobs').insert({ ...p.data, deadline: p.data.deadline || null, client_id: user.id }).select('id').single();
  if (error) return fail(error);
  revalidatePath('/jobs');
  return { ok: true, data: data.id };
}

export async function closeJobAction(jobId: string): Promise<ActionResult> {
  const { sb, user } = await authed();
  if (!sb) return demo();
  if (!user) return { ok: false, error: getDict().loginFirst };
  const { error } = await sb.from('jobs').update({ status: 'closed' }).eq('id', jobId).eq('client_id', user.id);
  if (error) return fail(error);
  revalidatePath('/dashboard/jobs');
  return { ok: true };
}

const applySchema = z.object({
  job_id: z.string().uuid(),
  cover_letter: z.string().trim().min(50, 'At least 50 characters').max(5000),
  proposed_amount: z.coerce.number().positive().max(1_000_000),
  delivery_days: z.coerce.number().int().min(1).max(365),
});
export async function applyAction(input: z.infer<typeof applySchema>): Promise<ActionResult> {
  if (!supabaseServer()) return demo();
  const p = applySchema.safeParse(input);
  if (!p.success) return { ok: false, fieldErrors: p.error.flatten().fieldErrors };
  const { sb, user } = await authed();
  if (!sb) return demo();
  if (!user) return { ok: false, error: getDict().loginFirst };
  const { error } = await sb.from('job_applications').insert({ ...p.data, freelancer_id: user.id });
  if (error) return { ok: false, error: error.code === '23505' ? getDict().alreadyApplied2 : error.message };
  revalidatePath(`/jobs/${p.data.job_id}`);
  return { ok: true };
}

export async function setApplicationStatusAction(appId: string, status: 'under_review' | 'shortlisted' | 'rejected' | 'withdrawn'): Promise<ActionResult> {
  const { sb, user } = await authed();
  if (!sb) return demo();
  if (!user) return { ok: false, error: getDict().loginFirst };
  const { error } = await sb.rpc('set_application_status', { p_app: appId, p_status: status });
  if (error) return fail(error);
  revalidatePath('/dashboard', 'layout');
  return { ok: true };
}

export async function hireAction(appId: string): Promise<ActionResult> {
  const { sb, user } = await authed();
  if (!sb) return demo();
  if (!user) return { ok: false, error: getDict().loginFirst };
  const { data, error } = await sb.rpc('hire_applicant', { p_application: appId });
  if (error) return fail(error);
  revalidatePath('/dashboard', 'layout');
  return { ok: true, data };
}

// ───────────── Microtasks ─────────────
export async function acceptTaskAction(taskId: string): Promise<ActionResult> {
  const { sb, user } = await authed();
  if (!sb) return demo();
  if (!user) return { ok: false, error: getDict().loginFirst };
  const { error } = await sb.rpc('accept_microtask', { p_task: taskId });
  if (error) return fail(error);
  revalidatePath('/tasks');
  return { ok: true };
}

// ───────────── Saved & notifications ─────────────
export async function toggleSaveAction(kind: 'job' | 'freelancer' | 'service' | 'task', itemId: string): Promise<ActionResult> {
  const { sb, user } = await authed();
  if (!sb) return demo();
  if (!user) return { ok: false, error: getDict().loginFirst };
  const key = { user_id: user.id, kind, item_id: itemId };
  const { data } = await sb.from('saved_items').select('item_id').match(key).maybeSingle();
  const { error } = data ? await sb.from('saved_items').delete().match(key) : await sb.from('saved_items').insert(key);
  if (error) return fail(error);
  revalidatePath('/dashboard/saved');
  return { ok: true, data: !data };
}

export async function markNotificationsReadAction(): Promise<ActionResult> {
  const { sb, user } = await authed();
  if (!sb) return demo();
  if (!user) return { ok: false };
  await sb.from('notifications').update({ read_at: new Date().toISOString() }).eq('user_id', user.id).is('read_at', null);
  revalidatePath('/', 'layout');
  return { ok: true };
}

export async function confirmAdultAction(): Promise<ActionResult> {
  // users.is_adult_confirmed is not client-writable; done with the service role after an explicit user confirmation.
  const { sb, user } = await authed();
  if (!sb) return demo();
  if (!user) return { ok: false, error: getDict().loginFirst };
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) return { ok: false, error: 'Not configured on the server.' };
  const admin = createClient(SUPABASE_URL, key, { auth: { persistSession: false } });
  const { error } = await admin.from('users').update({ is_adult_confirmed: true }).eq('id', user.id);
  return error ? fail(error) : { ok: true };
}
