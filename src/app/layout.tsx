import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/inter';
import './globals.css';
import { getLang } from '@/lib/i18n/server';
import { I18nProvider } from '@/lib/i18n/client';
import { ToastProvider } from '@/components/ui/toast';

export const metadata: Metadata = {
  title: { default: 'SkillBridge — Your Skills. Your Opportunities. Your Future.', template: '%s · SkillBridge' },
  description: 'A global marketplace for jobs, services, microtasks and professional talent.',
};
export const viewport: Viewport = { themeColor: '#F1F2F5', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = getLang();
  return (
    <html lang={lang}>
      <body><I18nProvider lang={lang}><ToastProvider>{children}</ToastProvider></I18nProvider></body>
    </html>
  );
}
