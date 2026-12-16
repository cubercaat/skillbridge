import { Skeleton } from '@/components/ui';
export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading">
      <div className="mb-6 flex items-center gap-3"><Skeleton className="h-9 w-48" /><div className="ml-auto flex gap-2"><Skeleton className="h-11 w-64" /><Skeleton className="h-11 w-11" /><Skeleton className="h-11 w-32" /></div></div>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]"><Skeleton className="h-[340px] rounded-card" /><Skeleton className="h-[340px] rounded-card" /></div>
      <div className="mt-5 grid gap-5 sm:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-40 rounded-card" />)}</div>
    </div>
  );
}
