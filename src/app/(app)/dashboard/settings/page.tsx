import { Settings } from 'lucide-react';
import { Top, DemoBanner } from '@/components/shell';
import { SettingsForm } from '@/components/profile-forms';
import { Empty, LinkButton } from '@/components/ui';
import { getEditableProfile } from '@/lib/data';
import { getDict } from '@/lib/i18n/server';

export const metadata = { title: 'Settings' };
export default async function SettingsPage() {
  const t = getDict();
  const p = await getEditableProfile();
  return (
    <>
      <Top title={t.settings} icon={<Settings className="h-7 w-7" strokeWidth={1.8} />} />
      <DemoBanner />
      {p ? <SettingsForm initial={p} /> : <Empty title="Sign in to edit your profile" action={<LinkButton href="/login?next=/dashboard/settings">{t.login}</LinkButton>} />}
    </>
  );
}
