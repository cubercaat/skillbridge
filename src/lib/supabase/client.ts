'use client';
import { createBrowserClient } from '@supabase/ssr';
import { SUPABASE_URL, SUPABASE_ANON, isConfigured } from './config';

let client: ReturnType<typeof createBrowserClient> | null = null;
export function supabaseBrowser() {
  if (!isConfigured) return null;
  client ??= createBrowserClient(SUPABASE_URL, SUPABASE_ANON);
  return client;
}
