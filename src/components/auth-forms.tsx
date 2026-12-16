'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, MailCheck } from 'lucide-react';
import { Button, Field, Input, Select } from './ui';
import { useI18n } from '@/lib/i18n/client';
import { forgotAction, loginAction, registerAction, resetPasswordAction } from '@/lib/actions';
import { cn } from '@/lib/utils';

const COUNTRIES = ['Uzbekistan', 'Kazakhstan', 'Kyrgyzstan', 'Tajikistan', 'Turkmenistan', 'Russia', 'Turkey', 'United Arab Emirates', 'Germany', 'United Kingdom', 'United States', 'Canada', 'India', 'Pakistan', 'Philippines', 'Indonesia', 'Egypt', 'Nigeria', 'Brazil', 'Other'];

function Password({ id, reg, invalid }: { id: string; reg: any; invalid?: boolean }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Input id={id} type={show ? 'text' : 'password'} autoComplete={id === 'pw-new' ? 'new-password' : 'current-password'} aria-invalid={invalid} className="pr-11" {...reg} />
      <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-mute hover:bg-black/5">{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
    </div>
  );
}
const FormError = ({ msg }: { msg?: string }) => msg ? <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13.5px] text-red-700">{msg}</p> : null;

export function LoginForm() {
  const { t } = useI18n();
  const router = useRouter(); const sp = useSearchParams();
  const [err, setErr] = useState<string>();
  const f = useForm<{ email: string; password: string }>();
  return (
    <>
      <h1 className="text-[30px] font-semibold tracking-tight text-ink">{t.login}</h1>
      <p className="mt-1.5 text-mute">{t.welcome}.</p>
      <form noValidate className="mt-8 space-y-4" onSubmit={f.handleSubmit(async (v) => {
        setErr(undefined);
        const r = await loginAction({ ...v, next: sp.get('next') ?? undefined });
        if (r.ok) { router.push(r.data as string); router.refresh(); } else setErr(r.error);
      })}>
        <FormError msg={err} />
        <Field id="em" label={t.email}><Input id="em" type="email" autoComplete="email" {...f.register('email', { required: true })} /></Field>
        <Field id="pw" label={t.password}><Password id="pw" reg={f.register('password', { required: true })} /></Field>
        <div className="flex justify-end"><Link href="/forgot-password" className="text-[13.5px] font-medium text-brand hover:underline">{t.forgot}</Link></div>
        <Button type="submit" size="lg" className="w-full" loading={f.formState.isSubmitting}>{t.login}</Button>
      </form>
      <p className="mt-6 text-center text-sm text-mute">{t.noAccount} <Link href="/register" className="font-medium text-ink hover:underline">{t.register}</Link></p>
    </>
  );
}

const reg = z.object({
  full_name: z.string().trim().min(2, 'Enter your name'),
  username: z.string().trim().toLowerCase().regex(/^[a-z0-9_]{3,30}$/, '3–30 lowercase letters, numbers or _'),
  email: z.string().trim().email('Enter a valid email'),
  password: z.string().min(10, 'At least 10 characters').regex(/\d/, 'Include a number').regex(/[A-Za-z]/, 'Include a letter'),
  country: z.string().min(2, 'Choose your country'),
  language: z.enum(['en', 'uz', 'ru']),
  intent: z.enum(['freelancer', 'client', 'both']),
  terms: z.literal(true, { errorMap: () => ({ message: 'Please accept the terms' }) }),
});
export function RegisterForm() {
  const { t, lang } = useI18n();
  const router = useRouter();
  const [err, setErr] = useState<string>();
  const f = useForm<z.infer<typeof reg>>({ resolver: zodResolver(reg), defaultValues: { intent: 'both', language: lang, country: '' } });
  const e = f.formState.errors;
  const intent = f.watch('intent');
  return (
    <>
      <h1 className="text-[30px] font-semibold tracking-tight text-ink">{t.register}</h1>
      <p className="mt-1.5 text-mute">{t.tagline}</p>
      <form noValidate className="mt-8 space-y-4" onSubmit={f.handleSubmit(async ({ terms, ...v }) => {
        setErr(undefined);
        const r = await registerAction(v);
        if (r.ok) router.push(`/verify-email?email=${encodeURIComponent(v.email)}`);
        else { Object.entries(r.fieldErrors ?? {}).forEach(([k, m]) => f.setError(k as any, { message: m?.[0] })); setErr(r.error); }
      })}>
        <FormError msg={err} />
        <fieldset><legend className="mb-1.5 text-[13px] font-medium">{t.intent}</legend>
          <div className="grid grid-cols-3 gap-2">{([['freelancer', t.intentF], ['client', t.intentC], ['both', t.intentB]] as const).map(([v, l]) => (
            <label key={v} className={cn('flex min-h-[52px] cursor-pointer items-center justify-center rounded-xl border px-2 text-center text-[13px] font-medium leading-tight transition', intent === v ? 'border-dark bg-dark text-white' : 'border-line hover:border-ink/30')}>
              <input type="radio" value={v} className="sr-only" {...f.register('intent')} />{l}</label>))}</div>
        </fieldset>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="fn" label={t.fullName} error={e.full_name?.message}><Input id="fn" autoComplete="name" aria-invalid={!!e.full_name} {...f.register('full_name')} /></Field>
          <Field id="un" label={t.username} error={e.username?.message}><Input id="un" autoComplete="username" aria-invalid={!!e.username} {...f.register('username')} /></Field>
        </div>
        <Field id="em" label={t.email} error={e.email?.message}><Input id="em" type="email" autoComplete="email" aria-invalid={!!e.email} {...f.register('email')} /></Field>
        <Field id="pw-new" label={t.password} error={e.password?.message} hint="10+ characters with a letter and a number"><Password id="pw-new" reg={f.register('password')} invalid={!!e.password} /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="co" label={t.country} error={e.country?.message}><Select id="co" aria-invalid={!!e.country} {...f.register('country')}><option value="">—</option>{COUNTRIES.map((c) => <option key={c}>{c}</option>)}</Select></Field>
          <Field id="la" label={t.language}><Select id="la" {...f.register('language')}><option value="en">English</option><option value="uz">O'zbekcha</option><option value="ru">Русский</option></Select></Field>
        </div>
        <label className="flex items-start gap-3 text-[13.5px] text-mute"><input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-[#087F67]" {...f.register('terms')} />
          <span>I agree to the <Link href="/terms" className="text-ink underline">Terms</Link> and <Link href="/privacy" className="text-ink underline">Privacy Policy</Link>.{e.terms && <span role="alert" className="block text-red-600">{e.terms.message}</span>}</span></label>
        <Button type="submit" size="lg" className="w-full" loading={f.formState.isSubmitting}>{t.register}</Button>
      </form>
      <p className="mt-6 text-center text-sm text-mute">{t.haveAccount} <Link href="/login" className="font-medium text-ink hover:underline">{t.login}</Link></p>
    </>
  );
}

export function ForgotForm() {
  const { t } = useI18n();
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState<string>();
  const f = useForm<{ email: string }>();
  if (sent) return <div className="text-center"><MailCheck className="mx-auto h-12 w-12 text-brand" /><h1 className="mt-4 text-2xl font-semibold">{t.checkEmail}</h1><p className="mt-2 text-mute">If an account exists for that address, a reset link is on its way.</p><Link href="/login" className="mt-6 inline-block font-medium text-brand">{t.login}</Link></div>;
  return (
    <>
      <h1 className="text-[30px] font-semibold tracking-tight">{t.forgot}</h1>
      <form noValidate className="mt-8 space-y-4" onSubmit={f.handleSubmit(async (v) => { const r = await forgotAction(v.email); r.ok ? setSent(true) : setErr(r.error); })}>
        <FormError msg={err} />
        <Field id="em" label={t.email}><Input id="em" type="email" autoComplete="email" {...f.register('email', { required: true })} /></Field>
        <Button type="submit" size="lg" className="w-full" loading={f.formState.isSubmitting}>{t.sendReset}</Button>
      </form>
      <p className="mt-6 text-center text-sm"><Link href="/login" className="text-mute hover:text-ink">← {t.login}</Link></p>
    </>
  );
}

export function ResetForm() {
  const router = useRouter();
  const [err, setErr] = useState<string>();
  const f = useForm<{ password: string }>();
  return (
    <>
      <h1 className="text-[30px] font-semibold tracking-tight">Set a new password</h1>
      <form noValidate className="mt-8 space-y-4" onSubmit={f.handleSubmit(async (v) => { const r = await resetPasswordAction(v.password); r.ok ? router.push('/dashboard') : setErr(r.error); })}>
        <FormError msg={err} />
        <Field id="pw-new" label="New password" hint="10+ characters"><Password id="pw-new" reg={f.register('password', { required: true })} /></Field>
        <Button type="submit" size="lg" className="w-full" loading={f.formState.isSubmitting}>Save password</Button>
      </form>
    </>
  );
}
