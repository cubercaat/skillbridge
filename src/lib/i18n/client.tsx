'use client';
import { createContext, useContext } from 'react';
import { dicts, type Lang, type Dict } from './dict';
const Ctx = createContext<{ lang: Lang; t: Dict }>({ lang: 'en', t: dicts.en });
export function I18nProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return <Ctx.Provider value={{ lang, t: dicts[lang] }}>{children}</Ctx.Provider>;
}
export const useI18n = () => useContext(Ctx);
export function setLang(l: Lang) {
  document.cookie = `lang=${l};path=/;max-age=31536000;samesite=lax`;
  location.reload();
}
