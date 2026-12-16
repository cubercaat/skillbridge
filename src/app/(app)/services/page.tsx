import Image from 'next/image';
import { Package, Star } from 'lucide-react';
import { Top, DemoBanner } from '@/components/shell';
import { Filters } from '@/components/filters';
import { catName } from '@/components/discover';
import { Avatar, Card, Empty, LinkButton } from '@/components/ui';
import { getCategories, getServices } from '@/lib/data';
import { getDict, getLang } from '@/lib/i18n/server';
import { money } from '@/lib/utils';
import Link from 'next/link';

export const metadata = { title: 'Services' };
export default async function ServicesPage({ searchParams }: { searchParams: { q?: string; cat?: string } }) {
  const t = getDict(), lang = getLang();
  const [cats, items] = await Promise.all([getCategories(), getServices(searchParams.q, searchParams.cat)]);
  return (
    <>
      <Top title={t.servicesTitle} icon={<Package className="h-7 w-7" strokeWidth={1.8} />} />
      <DemoBanner />
      <p className="-mt-2 mb-5 text-[15px] text-mute md:-mt-4">{t.servicesSub}</p>
      <div className="mb-5 rounded-card border border-line bg-white p-3">
        <Filters defs={[{ name: 'q', label: t.search, type: 'text', placeholder: t.search + '…' }, { name: 'cat', label: t.allCategories, options: cats.map((c) => ({ value: String(c.id), label: catName(c, lang) })) }]} />
      </div>
      {items.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((s) => (
            <Card key={s.id} hover className="overflow-hidden p-0">
              <div className="relative aspect-[16/10] bg-work">{s.cover_url && <Image src={s.cover_url} alt="" fill sizes="(min-width:1280px) 30vw, (min-width:640px) 45vw, 100vw" className="object-cover" />}</div>
              <div className="p-5">
                {s.seller && <Link href={`/talent/${s.seller.username}`} className="flex items-center gap-2 text-[13px] text-mute hover:text-ink"><Avatar src={s.seller.avatar_url} name={s.seller.full_name} size={26} />{s.seller.full_name}</Link>}
                <h3 className="mt-2.5 line-clamp-2 text-[16px] font-semibold leading-snug text-ink">{s.title}</h3>
                <div className="mt-4 flex items-center justify-between border-t border-line pt-3.5 text-[13.5px]">
                  <span className="flex items-center gap-1 text-ink"><Star className="h-3.5 w-3.5 fill-ink" />{s.rating_avg.toFixed(2)} <span className="text-mute">({s.rating_count})</span></span>
                  <span className="text-mute">{t.from} <b className="text-[15px] text-ink">{money(s.price_from)}</b> · {s.delivery_days} {t.days}</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : <Empty title={t.noResults} action={<LinkButton href="/services" variant="outline">{t.clearFilters}</LinkButton>} />}
    </>
  );
}
