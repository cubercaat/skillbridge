import Link from 'next/link';
import Image from 'next/image';
import { forwardRef } from 'react';
import { cn, initials } from '@/lib/utils';

type BtnProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'dark' | 'brand' | 'outline' | 'ghost' | 'light'; size?: 'sm' | 'md' | 'lg'; loading?: boolean };
const btnBase = 'inline-flex items-center justify-center gap-2 rounded-xl font-medium transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:opacity-50 disabled:pointer-events-none active:scale-[.98] whitespace-nowrap';
const btnVar = {
  dark: 'bg-dark text-white hover:bg-black shadow-sm',
  brand: 'bg-brand text-white hover:bg-[#066b57] shadow-sm',
  outline: 'border border-line bg-white text-ink hover:border-ink/30 hover:bg-work',
  ghost: 'text-ink hover:bg-black/5',
  light: 'bg-white text-ink hover:bg-white/90',
};
const btnSize = { sm: 'h-9 px-3.5 text-[13px]', md: 'h-11 px-5 text-sm', lg: 'h-12 px-6 text-[15px]' };
export const btn = (variant: keyof typeof btnVar = 'dark', size: keyof typeof btnSize = 'md', extra?: string) => cn(btnBase, btnVar[variant], btnSize[size], extra);

export const Button = forwardRef<HTMLButtonElement, BtnProps>(({ variant = 'dark', size = 'md', loading, className, children, ...p }, ref) => (
  <button ref={ref} className={btn(variant, size, className)} disabled={loading || p.disabled} {...p}>
    {loading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent" aria-hidden />}
    {children}
  </button>
));
Button.displayName = 'Button';

export const LinkButton = ({ href, variant = 'dark', size = 'md', className, children }: { href: string; variant?: keyof typeof btnVar; size?: keyof typeof btnSize; className?: string; children: React.ReactNode }) =>
  <Link href={href} className={btn(variant, size, className)}>{children}</Link>;

export const Card = ({ className, children, hover, ...p }: React.HTMLAttributes<HTMLDivElement> & { hover?: boolean }) => (
  <div className={cn('rounded-card border border-line/80 bg-card shadow-card', hover && 'transition duration-300 hover:-translate-y-0.5 hover:shadow-lift', className)} {...p}>{children}</div>
);

export const Badge = ({ tone = 'gray', children, className }: { tone?: 'gray' | 'green' | 'amber' | 'red' | 'dark'; children: React.ReactNode; className?: string }) => {
  const t = { gray: 'bg-work text-mute border-line', green: 'bg-brand-50 text-brand border-brand/15', amber: 'bg-amber-50 text-amber-700 border-amber-200', red: 'bg-red-50 text-red-700 border-red-200', dark: 'bg-dark text-white border-dark' }[tone];
  return <span className={cn('inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[12px] font-medium', t, className)}>{children}</span>;
};

export const Avatar = ({ src, name, size = 44, className }: { src?: string | null; name: string; size?: number; className?: string }) =>
  src ? <Image src={src} alt={name} width={size} height={size} className={cn('shrink-0 rounded-full object-cover', className)} style={{ width: size, height: size }} />
      : <span className={cn('grid shrink-0 place-items-center rounded-full bg-brand-50 font-semibold text-brand', className)} style={{ width: size, height: size, fontSize: size * 0.36 }}>{initials(name)}</span>;

export const Field = ({ label, error, hint, children, id }: { label: string; error?: string; hint?: string; children: React.ReactNode; id: string }) => (
  <div className="space-y-1.5">
    <label htmlFor={id} className="block text-[13px] font-medium text-ink">{label}</label>
    {children}
    {error ? <p role="alert" id={`${id}-err`} className="text-[12.5px] text-red-600">{error}</p> : hint ? <p className="text-[12.5px] text-mute">{hint}</p> : null}
  </div>
);
const inputCls = 'w-full rounded-xl border border-line bg-white px-3.5 text-[15px] text-ink placeholder:text-mute/70 transition focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/10 aria-[invalid=true]:border-red-400';
export const Input = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(({ className, ...p }, ref) => <input ref={ref} className={cn(inputCls, 'h-11', className)} {...p} />);
Input.displayName = 'Input';
export const Textarea = forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(({ className, ...p }, ref) => <textarea ref={ref} className={cn(inputCls, 'min-h-[120px] py-3 leading-relaxed', className)} {...p} />);
Textarea.displayName = 'Textarea';
const chevron = { backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' stroke='%23777D87' stroke-width='2'%3E%3Cpath d='m4 6 4 4 4-4'/%3E%3C/svg%3E\")", backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center' };
export const Select = forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(({ className, style, ...p }, ref) => <select ref={ref} className={cn(inputCls, 'h-11 appearance-none pr-9', className)} style={{ ...chevron, ...style }} {...p} />);
Select.displayName = 'Select';

export const Skeleton = ({ className }: { className?: string }) => <div className={cn('animate-pulse rounded-xl bg-black/[.06]', className)} />;

export const PageHeader = ({ title, sub, icon, action }: { title: string; sub?: string; icon?: React.ReactNode; action?: React.ReactNode }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 className="flex items-center gap-2.5 text-[28px] font-semibold tracking-tight text-ink sm:text-[32px]">{icon}{title}</h1>
      {sub && <p className="mt-1 text-[15px] text-mute">{sub}</p>}
    </div>
    {action}
  </div>
);

export const Empty = ({ title, text, action }: { title: string; text?: string; action?: React.ReactNode }) => (
  <Card className="grid place-items-center px-6 py-14 text-center">
    <div className="mb-3 h-12 w-12 rounded-2xl bg-brand-50" aria-hidden />
    <p className="text-[17px] font-semibold text-ink">{title}</p>
    {text && <p className="mt-1 max-w-sm text-sm text-mute">{text}</p>}
    {action && <div className="mt-5">{action}</div>}
  </Card>
);
