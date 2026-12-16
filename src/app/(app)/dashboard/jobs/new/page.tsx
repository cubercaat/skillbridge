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
          <p className="mb-2 font-semibold text-ink">Tips for a great post</p>
          <ul className="list-disc space-y-1.5 pl-4"><li>State the outcome, not just the task.</li><li>List what you already have (designs, access, content).</li><li>A realistic budget attracts experienced people.</li><li>Never ask applicants for passwords or payment.</li></ul>
        </Card>
      </div>
    </>
  );
}
