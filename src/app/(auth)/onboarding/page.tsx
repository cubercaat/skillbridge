import { redirect } from 'next/navigation';
import { Onboarding } from '@/components/profile-forms';
import { getEditableProfile } from '@/lib/data';
import { isConfigured } from '@/lib/supabase/config';
import { getDict } from '@/lib/i18n/server';
export const metadata = { title: 'Complete your profile' };
export default async function Page() {
  const t = getDict();
  if (!isConfigured) return <div><h1 className="text-2xl font-semibold">{t.onbTitle}</h1><p className="mt-2 text-mute">Onboarding saves to your account, so it needs Supabase connected.</p></div>;
  const p = await getEditableProfile();
  if (!p) redirect('/login?next=/onboarding');
  return <Onboarding initial={p} />;
}
