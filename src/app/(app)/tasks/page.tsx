import { ListChecks, Timer, Users } from 'lucide-react';
import { Top, DemoBanner } from '@/components/shell';
import { Filters } from '@/components/filters';
import { catName } from '@/components/discover';
import { AcceptTaskButton } from '@/components/forms';
import { Badge, Card, Empty } from '@/components/ui';
import { getCategories, getTasks } from '@/lib/data';
import { getDict, getLang } from '@/lib/i18n/server';
import { money } from '@/lib/utils';

export const metadata = { title: 'Microtasks' };
const left = (iso: string, t: { left_h: string; left_d: string }) => { const h = Math.max(0, Math.round((new Date(iso).getTime() - Date.now()) / 3600_000)); return h >= 48 ? `${Math.round(h / 24)}${t.left_d}` : `${h}${t.left_h}`; };
export default async function TasksPage({ searchParams }: { searchParams: { cat?: string } }) {
  const t = getDict(), lang = getLang();
  const [cats, tasks] = await Promise.all([getCategories(), getTasks(searchParams.cat)]);
  const cat = (id: number) => { const c = cats.find((x) => x.id === id); return c ? catName(c, lang) : ''; };
  return (
    <>
      <Top title={t.tasksTitle} icon={<ListChecks className="h-7 w-7" strokeWidth={1.8} />} />
      <DemoBanner />
      <p className="-mt-2 mb-5 text-[15px] text-mute md:-mt-4">{t.tasksSub}</p>
      <div className="mb-5 rounded-card border border-line bg-white p-3"><Filters defs={[{ name: 'cat', label: t.allCategories, options: cats.map((c) => ({ value: String(c.id), label: catName(c, lang) })) }]} /></div>
      {tasks.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {tasks.map((k) => {
            const spots = k.capacity - k.accepted_count;
            return (
              <Card key={k.id} hover className="flex flex-col p-5 sm:p-6">
                <div className="flex items-start justify-between gap-4">
                  <div><Badge>{cat(k.category_id)}</Badge><h3 className="mt-2.5 text-[17px] font-semibold leading-snug text-ink">{k.title}</h3></div>
                  <p className="shrink-0 text-[20px] font-semibold tabular-nums text-brand">{money(k.payment)}</p>
                </div>
                <p className="mt-2 line-clamp-3 text-[14px] leading-relaxed text-mute">{k.requirements}</p>
                <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                  <span className="flex gap-4 text-[13px] text-mute">
                    <span className="flex items-center gap-1.5"><Timer className="h-4 w-4" />{left(k.deadline, t)}</span>
                    <span className="flex items-center gap-1.5"><Users className="h-4 w-4" />{spots} {t.spotsLeft}</span>
                  </span>
                  <AcceptTaskButton taskId={k.id} full={spots <= 0} />
                </div>
              </Card>
            );
          })}
        </div>
      ) : <Empty title={t.noResults} />}
    </>
  );
}
