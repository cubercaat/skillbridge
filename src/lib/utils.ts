import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
export const cn = (...v: ClassValue[]) => twMerge(clsx(v));
export const money = (n: number, c = 'USD') =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: c, maximumFractionDigits: n % 1 ? 2 : 0 }).format(n);
type AgoT = { ago_m: string; ago_h: string; ago_d: string };
const AGO_EN: AgoT = { ago_m: 'm ago', ago_h: 'h ago', ago_d: 'd ago' };
export function ago(iso: string, t: AgoT = AGO_EN) {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 3600) return `${Math.max(1, Math.round(s / 60))}${t.ago_m}`;
  if (s < 86400) return `${Math.round(s / 3600)}${t.ago_h}`;
  return `${Math.round(s / 86400)}${t.ago_d}`;
}
/** Translates a validation message that is a dictionary key; leaves other text as is. */
export const tr = (t: Record<string, string>, m?: string) => (m ? t[m] ?? m : undefined);
export const initials = (n: string) => n.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();
