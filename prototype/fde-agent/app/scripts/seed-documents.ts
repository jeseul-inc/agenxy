// raw/ 폴더의 원본 문서를 documents 테이블에 등록한다 (멱등).
import fs from 'fs';
import path from 'path';
import { db, schema } from '../db/client';
import { KIND_OF_DIR } from '../lib/kinds';

const RAW = path.join(process.cwd(), '..', 'data', 'hanwi-trading', 'raw');
const mimeOf: Record<string, string> = { '.pdf': 'application/pdf', '.csv': 'text/csv', '.txt': 'text/plain', '.png': 'image/png' };

let n = 0;
for (const dir of fs.readdirSync(RAW)) {
  if (dir.startsWith('.') || !fs.statSync(path.join(RAW, dir)).isDirectory()) continue;
  for (const f of fs.readdirSync(path.join(RAW, dir))) {
    if (f.startsWith('.')) continue;
    const rel = `${dir}/${f}`;
    db.insert(schema.documents).values({
      id: `doc:${rel}`, path: rel, kind: KIND_OF_DIR[dir] ?? 'other',
      mime: mimeOf[path.extname(f)] ?? 'application/octet-stream', ingestedAt: new Date().toISOString(),
    }).onConflictDoNothing().run();
    n++;
  }
}
console.log(`등록된 문서: ${n}`);
