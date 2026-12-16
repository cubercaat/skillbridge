import { Top, DemoBanner } from '@/components/shell';
import { Card } from '@/components/ui';
import { JobForm } from '@/components/forms';
import { getCategories } from '@/lib/data';
import { getDict, getLang } from '@/lib/i18n/server';

export const metadata = { title: 'Post a job' };
export default async function NewJob() {
  const t = getDict();
  const cats = await getCategories();
  return (
    <>
      <Top title={t.newJob} />
      <DemoBanner />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Card className="p-6 sm:p-8"><JobForm categories={cats} lang={getLang()} /></Card>
        <Card className="h-fit p-6 text-[14px] leading-relaxed text-mute">
          <p className="mb-2 font-semibold text-ink">{t.tipsTitle}</p>
          <ul className="list-disc space-y-1.5 pl-4">{[t.tip1, t.tip2, t.tip3, t.tip4].map((x) => <li key={x}>{x}</li>)}</ul>
        </Card>
      </div>
    </>
  );
}
