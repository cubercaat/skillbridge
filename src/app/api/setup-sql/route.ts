// TEMPORARY: serves the schema once so it can be loaded into the Supabase SQL editor. Removed right after setup.
import { readFileSync } from 'fs';
import { join } from 'path';
export const dynamic = 'force-dynamic';
export async function GET(req: Request) {
  if (new URL(req.url).searchParams.get('k') !== '28c7aa726178719342317548') return new Response('Not found', { status: 404 });
  const sql = readFileSync(join(process.cwd(), 'src/app/api/setup-sql/setup.sql.txt'), 'utf8');
  return new Response(sql, { headers: { 'content-type': 'text/plain; charset=utf-8', 'access-control-allow-origin': 'https://supabase.com', 'cache-control': 'no-store' } });
}
