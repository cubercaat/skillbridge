import { Sidebar, MobileTabs, ShellProvider } from '@/components/shell';
import { getMe, getNotifications } from '@/lib/data';
import { isConfigured } from '@/lib/supabase/config';
import { demoMe } from '@/lib/demo';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const [me, notifications] = await Promise.all([getMe(), getNotifications()]);
  const shellMe = me ? { full_name: me.full_name, username: me.username, avatar_url: me.avatar_url, intent: me.intent, active_mode: me.active_mode }
    : isConfigured ? null : { ...demoMe, avatar_url: null };
  return (
    <ShellProvider value={{ me: shellMe, notifications, demo: !isConfigured }}>
      <div className="flex min-h-dvh bg-page">
        <Sidebar me={shellMe} />
        <main id="main" className="min-w-0 flex-1 bg-work px-4 pb-28 pt-5 sm:px-6 lg:px-9 lg:pb-12 lg:pt-8">
          <div className="mx-auto max-w-[1320px]">{children}</div>
        </main>
      </div>
      <MobileTabs />
    </ShellProvider>
  );
}
