'use client';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, ImagePlus } from 'lucide-react';
import { Avatar, Button, Card, Field, Input, Select, Textarea } from './ui';
import { TagInput } from './forms';
import { Modal } from './ui/modal';
import { useToast } from './ui/toast';
import { useI18n, setLang } from '@/lib/i18n/client';
import { LANGS } from '@/lib/i18n/dict';
import { confirmAdultAction, deleteAccountAction, setSkillsAction, switchModeAction, updateProfileAction } from '@/lib/actions';
import { supabaseBrowser } from '@/lib/supabase/client';
import { cn } from '@/lib/utils';

export type EditableProfile = {
  id: string; full_name: string; username: string; headline: string | null; about: string | null; country: string | null;
  languages: string[]; hourly_rate: number | null; availability: string; avatar_url: string | null; is_public: boolean;
  intent: string; active_mode: 'freelancer' | 'client'; preferred_language: string; skills: string[];
};

const LANG_OPTIONS = ['English', 'Uzbek', 'Russian', 'Turkish', 'Kazakh', 'German', 'French', 'Spanish', 'Arabic', 'Korean', 'Chinese'];

async function uploadAvatar(file: File, userId: string): Promise<string> {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('Use a JPG, PNG or WebP image.');
  if (file.size > 2 * 1024 * 1024) throw new Error('Image must be under 2 MB.');
  const sb = supabaseBrowser();
  if (!sb) throw new Error('Demo mode: connect Supabase to upload.');
  const path = `${userId}/avatar-${Date.now()}.${file.type.split('/')[1]}`;
  const { error } = await sb.storage.from('avatars').upload(path, file, { upsert: true, contentType: file.type });
  if (error) throw error;
  return sb.storage.from('avatars').getPublicUrl(path).data.publicUrl;
}

function AvatarPicker({ p, onChange }: { p: EditableProfile; onChange: (url: string) => void }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  return (
    <div className="flex items-center gap-4">
      <Avatar src={p.avatar_url} name={p.full_name} size={72} />
      <label className={cn('inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-line bg-white px-4 text-sm font-medium hover:border-ink/30', busy && 'opacity-60')}>
        <ImagePlus className="h-4 w-4" />{busy ? 'Uploading…' : 'Upload photo'}
        <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy} onChange={async (e) => {
          const f = e.target.files?.[0]; if (!f) return;
          setBusy(true);
          try { const url = await uploadAvatar(f, p.id); const r = await updateProfileAction({ avatar_url: url }); if (!r.ok) throw new Error(r.error); onChange(url); toast('Photo updated'); }
          catch (err) { toast((err as Error).message, 'err'); } finally { setBusy(false); }
        }} />
      </label>
    </div>
  );
}

export function SettingsForm({ initial }: { initial: EditableProfile }) {
  const { t, lang } = useI18n();
  const toast = useToast();
  const router = useRouter();
  const [p, setP] = useState(initial);
  const [pending, start] = useTransition();
  const [del, setDel] = useState(false);
  const [confirm, setConfirm] = useState('');
  const set = <K extends keyof EditableProfile>(k: K, v: EditableProfile[K]) => setP((s) => ({ ...s, [k]: v }));
  const save = () => start(async () => {
    const [a, b] = await Promise.all([
      updateProfileAction({ full_name: p.full_name, headline: p.headline ?? '', about: p.about ?? '', country: p.country ?? '', languages: p.languages, hourly_rate: p.hourly_rate, availability: p.availability as any, is_public: p.is_public }),
      setSkillsAction(p.skills),
    ]);
    if (a.ok && b.ok) { toast('Profile saved'); router.refresh(); } else toast(a.error ?? b.error ?? Object.values(a.fieldErrors ?? {})[0]?.[0] ?? 'Could not save', 'err');
  });
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <Card className="space-y-5 p-6 sm:p-8">
        <AvatarPicker p={p} onChange={(u) => set('avatar_url', u)} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="fn" label={t.fullName}><Input id="fn" value={p.full_name} onChange={(e) => set('full_name', e.target.value)} /></Field>
          <Field id="un" label={t.username} hint="Usernames can't be changed."><Input id="un" value={'@' + p.username} disabled /></Field>
        </div>
        <Field id="hl" label={t.headline}><Input id="hl" maxLength={120} placeholder="e.g. Full-stack developer · Next.js" value={p.headline ?? ''} onChange={(e) => set('headline', e.target.value)} /></Field>
        <Field id="ab" label={t.about} hint={`${(p.about ?? '').length}/4000`}><Textarea id="ab" rows={6} maxLength={4000} value={p.about ?? ''} onChange={(e) => set('about', e.target.value)} /></Field>
        <Field id="sk" label={t.skills}><TagInput id="sk" value={p.skills} onChange={(v) => set('skills', v)} max={20} /></Field>
        <Field id="lg" label={t.languages}><TagInput id="lg" value={p.languages} onChange={(v) => set('languages', v)} suggestions={LANG_OPTIONS} max={10} /></Field>
        <div className="grid gap-5 sm:grid-cols-3">
          <Field id="co" label={t.country}><Input id="co" value={p.country ?? ''} onChange={(e) => set('country', e.target.value)} /></Field>
          <Field id="hr" label={t.hourlyRate}><Input id="hr" type="number" inputMode="decimal" value={p.hourly_rate ?? ''} onChange={(e) => set('hourly_rate', e.target.value ? Number(e.target.value) : null)} /></Field>
          <Field id="av" label={t.availability}><Select id="av" value={p.availability} onChange={(e) => set('availability', e.target.value)}><option value="available">Available</option><option value="limited">Limited</option><option value="unavailable">Unavailable</option></Select></Field>
        </div>
        <label className="flex items-center gap-3 text-sm"><input type="checkbox" className="h-5 w-5 accent-[#087F67]" checked={p.is_public} onChange={(e) => set('is_public', e.target.checked)} />Show my profile publicly in Find Talent</label>
        <Button size="lg" loading={pending} onClick={save}>{t.saveChanges}</Button>
      </Card>
      <div className="space-y-5">
        {p.intent === 'both' && (
          <Card className="p-6">
            <p className="mb-3 font-semibold text-ink">{t.switchMode}</p>
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-work p-1">
              {(['freelancer', 'client'] as const).map((m) => (
                <button key={m} onClick={() => start(async () => { const r = await switchModeAction(m); if (r.ok) { set('active_mode', m); router.refresh(); } else toast(r.error!, 'err'); })}
                  className={cn('h-10 rounded-lg text-sm font-medium transition', p.active_mode === m ? 'bg-white text-ink shadow-sm' : 'text-mute')}>{m === 'client' ? t.modeC : t.modeF}</button>
              ))}
            </div>
          </Card>
        )}
        <Card className="p-6">
          <p className="mb-3 font-semibold text-ink">{t.language}</p>
          <div className="flex gap-2">{LANGS.map((l) => <button key={l.code} onClick={async () => { await updateProfileAction({ preferred_language: l.code }); setLang(l.code); }} className={cn('h-10 flex-1 rounded-xl border text-sm font-medium', lang === l.code ? 'border-dark bg-dark text-white' : 'border-line')}>{l.label}</button>)}</div>
        </Card>
        <Card className="p-6">
          <p className="font-semibold text-ink">Paid work</p>
          <p className="mt-1 text-sm text-mute">Accepting paid tasks and requesting payouts requires confirming you are an adult.</p>
          <Button variant="outline" className="mt-3 w-full" loading={pending} onClick={() => start(async () => { const r = await confirmAdultAction(); toast(r.ok ? 'Confirmed' : r.error!, r.ok ? 'ok' : 'err'); })}>I am 18 or older</Button>
        </Card>
        <Card className="border-red-100 p-6">
          <p className="font-semibold text-red-700">{t.deleteAccount}</p>
          <p className="mt-1 text-sm text-mute">Permanently removes your profile, jobs, applications and messages. This can't be undone.</p>
          <Button variant="outline" className="mt-3 w-full border-red-200 text-red-700 hover:bg-red-50" onClick={() => setDel(true)}>{t.deleteAccount}</Button>
        </Card>
      </div>
      <Modal open={del} onClose={() => setDel(false)} title={t.deleteAccount}>
        <p className="text-sm text-mute">Type <b className="text-ink">DELETE</b> to confirm. Your account and data are removed permanently.</p>
        <Input className="mt-4" value={confirm} onChange={(e) => setConfirm(e.target.value)} aria-label="Confirmation" />
        <Button className="mt-4 w-full bg-red-600 hover:bg-red-700" disabled={confirm !== 'DELETE'} loading={pending}
          onClick={() => start(async () => { const r = await deleteAccountAction(confirm); if (r.ok) location.href = '/'; else toast(r.error!, 'err'); })}>{t.deleteAccount}</Button>
      </Modal>
    </div>
  );
}

const STEPS = ['photo', 'intro', 'skills', 'languages', 'rate'] as const;
export function Onboarding({ initial }: { initial: EditableProfile }) {
  const { t } = useI18n();
  const toast = useToast();
  const router = useRouter();
  const [p, setP] = useState(initial);
  const [i, setI] = useState(0);
  const [pending, start] = useTransition();
  const step = STEPS[i];
  const pct = Math.round(([p.avatar_url, p.headline, (p.about ?? '').length > 80, p.skills.length, p.languages.length, p.hourly_rate].filter(Boolean).length / 6) * 100);
  const next = () => start(async () => {
    const r = step === 'skills' ? await setSkillsAction(p.skills)
      : await updateProfileAction({ headline: p.headline ?? '', about: p.about ?? '', languages: p.languages, hourly_rate: p.hourly_rate, availability: p.availability as any, onboarding_step: i + 1 });
    if (!r.ok) return toast(r.error ?? Object.values(r.fieldErrors ?? {})[0]?.[0] ?? 'Could not save', 'err');
    if (i < STEPS.length - 1) setI(i + 1); else { toast('Profile ready'); router.push('/dashboard'); }
  });
  const titles = { photo: 'Add a profile photo', intro: 'Introduce yourself', skills: 'What are you good at?', languages: 'Which languages do you work in?', rate: 'Rate & availability' };
  return (
    <Card className="mx-auto max-w-2xl p-6 sm:p-10">
      <div className="mb-8">
        <div className="mb-2 flex justify-between text-[13px] text-mute"><span>{t.profileComplete}</span><span className="font-semibold tabular-nums text-ink">{pct}%</span></div>
        <div className="h-2 overflow-hidden rounded-full bg-line"><motion.div className="h-full bg-brand" animate={{ width: `${pct}%` }} /></div>
        <ol className="mt-5 flex gap-2" aria-label="Steps">{STEPS.map((s, n) => <li key={s} className={cn('h-1.5 flex-1 rounded-full', n <= i ? 'bg-dark' : 'bg-line')} aria-current={n === i ? 'step' : undefined} />)}</ol>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: .2 }} className="space-y-5">
          <h1 className="text-[26px] font-semibold tracking-tight text-ink">{titles[step]}</h1>
          {step === 'photo' && <><p className="text-mute">A clear, friendly photo builds trust with clients.</p><AvatarPicker p={p} onChange={(u) => setP({ ...p, avatar_url: u })} /></>}
          {step === 'intro' && <>
            <Field id="h" label={t.headline}><Input id="h" maxLength={120} value={p.headline ?? ''} onChange={(e) => setP({ ...p, headline: e.target.value })} placeholder="e.g. Brand designer for food & lifestyle" /></Field>
            <Field id="a" label={t.about} hint="Who you help, how you work, results you've delivered."><Textarea id="a" rows={6} value={p.about ?? ''} onChange={(e) => setP({ ...p, about: e.target.value })} /></Field>
          </>}
          {step === 'skills' && <Field id="s" label={t.skills}><TagInput id="s" value={p.skills} onChange={(v) => setP({ ...p, skills: v })} max={20} /></Field>}
          {step === 'languages' && <Field id="l" label={t.languages}><TagInput id="l" value={p.languages} onChange={(v) => setP({ ...p, languages: v })} suggestions={LANG_OPTIONS} max={10} /></Field>}
          {step === 'rate' && <div className="grid gap-5 sm:grid-cols-2">
            <Field id="r" label={t.hourlyRate}><Input id="r" type="number" value={p.hourly_rate ?? ''} onChange={(e) => setP({ ...p, hourly_rate: e.target.value ? Number(e.target.value) : null })} /></Field>
            <Field id="v" label={t.availability}><Select id="v" value={p.availability} onChange={(e) => setP({ ...p, availability: e.target.value })}><option value="available">Available</option><option value="limited">Limited</option><option value="unavailable">Unavailable</option></Select></Field>
          </div>}
        </motion.div>
      </AnimatePresence>
      <div className="mt-10 flex items-center justify-between gap-3">
        <Button variant="ghost" disabled={i === 0} onClick={() => setI(i - 1)}>{t.back}</Button>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => (i < STEPS.length - 1 ? setI(i + 1) : router.push('/dashboard'))}>Skip</Button>
          <Button loading={pending} onClick={next}>{i === STEPS.length - 1 ? <><Check className="h-4 w-4" />{t.finish}</> : t.next}</Button>
        </div>
      </div>
    </Card>
  );
}
