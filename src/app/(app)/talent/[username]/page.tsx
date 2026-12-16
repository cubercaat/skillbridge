import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Globe2, MapPin, Star, Clock } from 'lucide-react';
import { Top, DemoBanner } from '@/components/shell';
import { Avatar, Badge, Card, btn } from '@/components/ui';
import { SaveButton } from '@/components/forms';
import { getTalent, getMe, getServices } from '@/lib/data';
import { getDict } from '@/lib/i18n/server';
import { money } from '@/lib/utils';

export default async function ProfilePage({ params }: { params: { username: string } }) {
  const t = getDict();
  const [p, me] = await Promise.all([getTalent(params.username), getMe()]);
  if (!p) notFound();
  const services = (await getServices()).filter((s) => s.seller_id === p.user_id);
  const own = me?.id === p.user_id;
  return (
    <>
      <Top />
      <DemoBanner />
      <Card className="overflow-hidden p-0">
        <div className="h-32 bg-[linear-gradient(120deg,#e9ecef,#f7f8fa_45%,#e3f1ec)] sm:h-40" />
        <div className="px-6 pb-7 sm:px-8">
          <div className="-mt-12 flex flex-wrap items-end gap-5">
            <Avatar src={p.avatar_url} name={p.full_name} size={104} className="ring-4 ring-white" />
            <div className="min-w-0 flex-1 pb-1">
              <h1 className="text-[26px] font-semibold tracking-tight text-ink">{p.full_name}</h1>
              <p className="text-[15px] text-mute">{p.headline}</p>
            </div>
            <div className="flex flex-wrap gap-2 pb-1">
              {own ? <Link href="/dashboard/settings" className={btn('outline')}>Edit profile</Link> : <>
                <SaveButton kind="freelancer" id={p.user_id} />
              </>}
            </div>
          </div>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[14px] text-mute">
            <span className="flex items-center gap-1.5"><Star className="h-4 w-4 fill-ink text-ink" /><b className="font-semibold text-ink">{p.rating_avg.toFixed(2)}</b> ({p.rating_count})</span>
            <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4" />{p.country}</span>
            <span className="flex items-center gap-1.5"><Globe2 className="h-4 w-4" />{p.languages.join(', ')}</span>
            <span className="flex items-center gap-1.5"><Clock className="h-4 w-4" />{p.completed_count} {t.projectsDone}</span>
            {p.hourly_rate && <span className="font-semibold text-ink">{money(p.hourly_rate)}{t.perHour}</span>}
          </div>
        </div>
      </Card>
      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Card className="p-6 sm:p-8">
          <h2 className="text-[18px] font-semibold text-ink">{t.about}</h2>
          <p className="mt-3 whitespace-pre-line text-[15px] leading-[1.7] text-ink/85">{p.about ?? `${p.headline}. Based in ${p.country}.`}</p>
          {services.length > 0 && <>
            <h2 className="mt-8 text-[18px] font-semibold text-ink">{t.services}</h2>
            <ul className="mt-3 divide-y divide-line">{services.map((s) => <li key={s.id} className="flex items-center justify-between gap-4 py-3 text-[15px]"><span>{s.title}</span><span className="shrink-0 text-mute">{t.from} <b className="text-ink">{money(s.price_from)}</b></span></li>)}</ul>
          </>}
        </Card>
        <Card className="h-fit p-6">
          <h2 className="text-[15px] font-semibold text-ink">{t.skills}</h2>
          <div className="mt-3 flex flex-wrap gap-2">{(p.skills ?? []).map((s) => <Badge key={s}>{s}</Badge>)}</div>
        </Card>
      </div>
    </>
  );
}
