import Link from 'next/link';
import { Logo } from '@/components/logo';
export default function NotFound() {
  return (
    <div className="grid min-h-dvh place-items-center bg-page px-6 text-center">
      <div><div className="flex justify-center"><Logo /></div><p className="mt-10 text-[64px] font-bold tracking-tight text-ink">404</p><p className="text-mute">This page doesn't exist or was removed.</p>
        <Link href="/" className="mt-6 inline-flex h-11 items-center rounded-xl bg-dark px-5 text-sm font-medium text-white">Go home</Link></div>
    </div>
  );
}
