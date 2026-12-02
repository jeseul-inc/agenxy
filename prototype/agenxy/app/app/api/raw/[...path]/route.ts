import fs from 'fs';
import path from 'path';
import { RAW_DIR } from '@/lib/data';

const MIME: Record<string, string> = { '.pdf': 'application/pdf', '.png': 'image/png', '.csv': 'text/csv; charset=utf-8', '.txt': 'text/plain; charset=utf-8' };

// 원본 문서 서빙 (RAW_DIR 밖으로 나가는 경로는 차단)
export async function GET(_req: Request, ctx: { params: Promise<{ path: string[] }> }) {
  const segs = (await ctx.params).path.map((s) => { try { return decodeURIComponent(s); } catch { return s; } });
  const abs = path.join(RAW_DIR, ...segs);
  if (!abs.startsWith(RAW_DIR + path.sep) || !fs.existsSync(abs) || !fs.statSync(abs).isFile()) return new Response('Not found', { status: 404 });
  return new Response(fs.readFileSync(abs), { headers: { 'Content-Type': MIME[path.extname(abs)] ?? 'application/octet-stream' } });
}
