export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
export const SUPABASE_ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';
/** False until real Supabase credentials are set; the app then runs on labelled sample data, read-only. */
export const isConfigured = SUPABASE_URL.startsWith('https://') && SUPABASE_ANON.length > 20;
