'use client';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Bookmark, BookmarkCheck, X } from 'lucide-react';
import { Button, Field, Input, Select, Textarea } from './ui';
import { Modal } from './ui/modal';
import { useToast } from './ui/toast';
import { useI18n } from '@/lib/i18n/client';
import { acceptTaskAction, applyAction, closeJobAction, createJobAction, hireAction, setApplicationStatusAction, toggleSaveAction, type ActionResult } from '@/lib/actions';
import type { Category } from '@/lib/types';
import { cn } from '@/lib/utils';

function useAction() {
  const toast = useToast();
  const router = useRouter();
  const [pending, start] = useTransition();
  const run = (fn: () => Promise<ActionResult>, ok: string, after?: (r: ActionResult) => void) =>
    start(async () => {
      const r = await fn();
      if (r.ok) { toast(ok); after?.(r); router.refresh(); }
      else toast(r.error ?? Object.values(r.fieldErrors ?? {})[0]?.[0] ?? 'Something went wrong', 'err');
    });
  return { pending, run };
}

export function SaveButton({ kind, id, initial = false }: { kind: 'job' | 'freelancer' | 'service' | 'task'; id: string; initial?: boolean }) {
  const { t } = useI18n();
  const [saved, setSaved] = useState(initial);
  const { pending, run } = useAction();
  return (
    <Button variant="outline" loading={pending} aria-pressed={saved}
      onClick={() => run(() => toggleSaveAction(kind, id), saved ? 'Removed from saved' : 'Saved', () => setSaved((s) => !s))}>
      {saved ? <BookmarkCheck className="h-4 w-4 text-brand" /> : <Bookmark className="h-4 w-4" />}{saved ? t.savedL : t.save}
    </Button>
  );
}

const applySchema = z.object({
  cover_letter: z.string().trim().min(50, 'At least 50 characters').max(5000),
  proposed_amount: z.coerce.number({ invalid_type_error: 'Enter a number' }).positive('Must be above 0'),
  delivery_days: z.coerce.number().int().min(1).max(365),
});
export function ApplyButton({ jobId, suggested, disabled }: { jobId: string; suggested: number; disabled?: boolean }) {
  const { t } = useI18n();
  const toast = useToast();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const f = useForm<z.infer<typeof applySchema>>({ resolver: zodResolver(applySchema), defaultValues: { cover_letter: '', proposed_amount: suggested, delivery_days: 7 } });
  const e = f.formState.errors;
  const len = f.watch('cover_letter')?.length ?? 0;
  return (
    <>
      <Button size="lg" variant="brand" className="w-full" disabled={disabled} onClick={() => setOpen(true)}>{disabled ? t.alreadyApplied : t.apply}</Button>
      <Modal open={open} onClose={() => setOpen(false)} title={t.apply} wide>
        <form noValidate className="space-y-4" onSubmit={f.handleSubmit(async (v) => {
          const r = await applyAction({ ...v, job_id: jobId });
          if (r.ok) { toast('Application sent'); setOpen(false); router.refresh(); }
          else { Object.entries(r.fieldErrors ?? {}).forEach(([k, m]) => f.setError(k as any, { message: m?.[0] })); if (r.error) toast(r.error, 'err'); }
        })}>
          <Field id="cl" label={t.coverLetter} error={e.cover_letter?.message} hint={`${len}/5000 · min 50`}>
            <Textarea id="cl" rows={7} aria-invalid={!!e.cover_letter} placeholder="Explain how you would approach this project and why you are a good fit…" {...f.register('cover_letter')} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="pa" label={t.yourPrice} error={e.proposed_amount?.message}><Input id="pa" type="number" inputMode="decimal" aria-invalid={!!e.proposed_amount} {...f.register('proposed_amount')} /></Field>
            <Field id="dd" label={t.deliveryDays} error={e.delivery_days?.message}><Input id="dd" type="number" inputMode="numeric" aria-invalid={!!e.delivery_days} {...f.register('delivery_days')} /></Field>
          </div>
          <p className="rounded-xl bg-work px-3.5 py-2.5 text-[12.5px] text-mute">Keep payments and communication on SkillBridge. Never share passwords or pay outside the platform.</p>
          <Button type="submit" size="lg" className="w-full" loading={f.formState.isSubmitting}>{t.submitApp}</Button>
        </form>
      </Modal>
    </>
  );
}

const SKILL_SUGGEST = ['React', 'Next.js', 'Node.js', 'Python', 'TypeScript', 'Figma', 'SEO', 'Copywriting', 'SMM', 'Premiere Pro', 'SQL', 'Power BI', 'Telegram Bots', 'Penetration Testing', 'English–Uzbek', 'WordPress'];
export function TagInput({ value, onChange, id, suggestions = SKILL_SUGGEST, max = 15 }: { value: string[]; onChange: (v: string[]) => void; id: string; suggestions?: string[]; max?: number }) {
  const [q, setQ] = useState('');
  const add = (s: string) => { const v = s.trim(); if (v && !value.includes(v) && value.length < max) onChange([...value, v]); setQ(''); };
  const sugg = suggestions.filter((s) => !value.includes(s) && s.toLowerCase().includes(q.toLowerCase())).slice(0, 8);
  return (
    <div>
      <div className="flex min-h-11 flex-wrap items-center gap-1.5 rounded-xl border border-line bg-white px-2 py-1.5 focus-within:border-brand focus-within:ring-4 focus-within:ring-brand/10">
        {value.map((s) => (
          <span key={s} className="flex items-center gap-1 rounded-lg bg-work py-1 pl-2.5 pr-1 text-[13px]">{s}
            <button type="button" aria-label={`Remove ${s}`} onClick={() => onChange(value.filter((x) => x !== s))} className="rounded p-0.5 text-mute hover:bg-black/5"><X className="h-3.5 w-3.5" /></button></span>
        ))}
        <input id={id} value={q} onChange={(e) => setQ(e.target.value)} placeholder={value.length ? '' : 'Type and press Enter'}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(q); } if (e.key === 'Backspace' && !q && value.length) onChange(value.slice(0, -1)); }}
          className="h-8 min-w-[120px] flex-1 bg-transparent px-1.5 text-[15px] focus:outline-none" />
      </div>
      {sugg.length > 0 && <div className="mt-2 flex flex-wrap gap-1.5">{sugg.map((s) => <button type="button" key={s} onClick={() => add(s)} className="rounded-lg border border-line px-2.5 py-1 text-[12.5px] text-mute hover:border-brand hover:text-brand">+ {s}</button>)}</div>}
    </div>
  );
}

const jobForm = z.object({
  title: z.string().trim().min(8, 'At least 8 characters').max(140),
  description: z.string().trim().min(30, 'At least 30 characters').max(10000),
  category_id: z.coerce.number().int().positive('Choose a category'),
  pay_type: z.enum(['fixed', 'hourly']),
  budget_min: z.coerce.number().positive('Required'),
  budget_max: z.coerce.number().positive('Required'),
  deadline: z.string().optional(),
  experience: z.enum(['entry', 'intermediate', 'expert']),
  duration: z.string().optional(),
  is_remote: z.boolean(),
  location: z.string().optional(),
}).refine((v) => v.budget_max >= v.budget_min, { path: ['budget_max'], message: 'Must be ≥ minimum' });
export function JobForm({ categories, lang }: { categories: Category[]; lang: string }) {
  const { t } = useI18n();
  const toast = useToast();
  const router = useRouter();
  const [skills, setSkills] = useState<string[]>([]);
  const f = useForm<z.infer<typeof jobForm>>({ resolver: zodResolver(jobForm), defaultValues: { pay_type: 'fixed', experience: 'intermediate', is_remote: true, category_id: 0 as any } });
  const e = f.formState.errors;
  const remote = f.watch('is_remote');
  const nm = (c: Category) => (lang === 'uz' ? c.name_uz : lang === 'ru' ? c.name_ru : c.name_en);
  return (
    <form noValidate className="space-y-5" onSubmit={f.handleSubmit(async (v) => {
      const r = await createJobAction({ ...v, skills, duration: v.duration ?? '', location: v.location ?? null });
      if (r.ok) { toast('Job published'); router.push(`/jobs/${r.data}`); }
      else { Object.entries(r.fieldErrors ?? {}).forEach(([k, m]) => f.setError(k as any, { message: m?.[0] })); if (r.error) toast(r.error, 'err'); }
    })}>
      <Field id="title" label={t.jobTitle} error={e.title?.message}><Input id="title" aria-invalid={!!e.title} placeholder="e.g. Build a booking website for a dental clinic" {...f.register('title')} /></Field>
      <Field id="desc" label={t.description} error={e.description?.message}><Textarea id="desc" rows={8} aria-invalid={!!e.description} placeholder="Goals, scope, deliverables, what you already have…" {...f.register('description')} /></Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="cat" label={t.category} error={e.category_id?.message}>
          <Select id="cat" aria-invalid={!!e.category_id} {...f.register('category_id')}><option value={0}>—</option>{categories.map((c) => <option key={c.id} value={c.id}>{nm(c)}</option>)}</Select>
        </Field>
        <Field id="lvl" label={t.level}><Select id="lvl" {...f.register('experience')}><option value="entry">Entry</option><option value="intermediate">Intermediate</option><option value="expert">Expert</option></Select></Field>
      </div>
      <Field id="skills" label={t.skills}><TagInput id="skills" value={skills} onChange={setSkills} /></Field>
      <fieldset>
        <legend className="mb-1.5 text-[13px] font-medium text-ink">{t.payType}</legend>
        <div className="grid grid-cols-2 gap-2">
          {(['fixed', 'hourly'] as const).map((p) => (
            <label key={p} className={cn('flex h-11 cursor-pointer items-center justify-center rounded-xl border text-sm font-medium transition', f.watch('pay_type') === p ? 'border-dark bg-dark text-white' : 'border-line bg-white hover:border-ink/30')}>
              <input type="radio" value={p} className="sr-only" {...f.register('pay_type')} />{p === 'fixed' ? t.fixed : t.hourly}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="bmin" label={`${t.budgetMin} (USD)`} error={e.budget_min?.message}><Input id="bmin" type="number" inputMode="decimal" aria-invalid={!!e.budget_min} {...f.register('budget_min')} /></Field>
        <Field id="bmax" label={`${t.budgetMax} (USD)`} error={e.budget_max?.message}><Input id="bmax" type="number" inputMode="decimal" aria-invalid={!!e.budget_max} {...f.register('budget_max')} /></Field>
        <Field id="dl" label={t.deadline}><Input id="dl" type="date" min={new Date().toISOString().slice(0, 10)} {...f.register('deadline')} /></Field>
        <Field id="dur" label={t.duration}><Select id="dur" {...f.register('duration')}><option>Less than a week</option><option>1–3 weeks</option><option>1 month</option><option>1–3 months</option><option>Ongoing</option></Select></Field>
      </div>
      <label className="flex items-center gap-3 text-sm"><input type="checkbox" className="h-5 w-5 rounded accent-[#087F67]" {...f.register('is_remote')} />{t.remote}</label>
      {!remote && <Field id="loc" label="Location"><Input id="loc" placeholder="City, country" {...f.register('location')} /></Field>}
      <Button type="submit" size="lg" className="w-full sm:w-auto" loading={f.formState.isSubmitting}>{t.publish}</Button>
    </form>
  );
}

export function ApplicantActions({ appId, status }: { appId: string; status: string }) {
  const { t } = useI18n();
  const { pending, run } = useAction();
  const router = useRouter();
  if (['accepted', 'rejected', 'withdrawn'].includes(status)) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {status !== 'shortlisted' && <Button size="sm" variant="outline" disabled={pending} onClick={() => run(() => setApplicationStatusAction(appId, 'shortlisted'), 'Shortlisted')}>{t.shortlist}</Button>}
      <Button size="sm" variant="ghost" disabled={pending} onClick={() => run(() => setApplicationStatusAction(appId, 'rejected'), 'Rejected')}>{t.reject}</Button>
      <Button size="sm" variant="brand" disabled={pending} onClick={() => run(() => hireAction(appId), 'Project created', (r) => r.data && router.push('/dashboard'))}>{t.hire}</Button>
    </div>
  );
}

export function WithdrawButton({ appId }: { appId: string }) {
  const { t } = useI18n();
  const { pending, run } = useAction();
  return <Button size="sm" variant="outline" loading={pending} onClick={() => run(() => setApplicationStatusAction(appId, 'withdrawn'), 'Application withdrawn')}>{t.withdraw}</Button>;
}
export function CloseJobButton({ jobId }: { jobId: string }) {
  const { t } = useI18n();
  const { pending, run } = useAction();
  return <Button size="sm" variant="outline" loading={pending} onClick={() => run(() => closeJobAction(jobId), 'Job closed')}>{t.closeJob}</Button>;
}
export function AcceptTaskButton({ taskId, full }: { taskId: string; full: boolean }) {
  const { t } = useI18n();
  const { pending, run } = useAction();
  return <Button size="sm" variant="dark" disabled={full} loading={pending} onClick={() => run(() => acceptTaskAction(taskId), 'Task accepted — it is now in your workspace')}>{full ? 'Full' : t.acceptTask}</Button>;
}
