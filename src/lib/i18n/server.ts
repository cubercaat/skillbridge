import { cookies } from 'next/headers';
import { dicts, type Lang } from './dict';
export function getLang(): Lang {
  const v = cookies().get('lang')?.value;
  return v === 'uz' || v === 'ru' ? v : 'en';
}
export const getDict = () => dicts[getLang()];
