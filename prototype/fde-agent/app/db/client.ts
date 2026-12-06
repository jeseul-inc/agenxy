import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import path from 'path';
import * as schema from './schema';

// 로컬 파일 DB. MySQL로 옮길 때는 이 파일의 드라이버/연결만 교체한다.
const file = process.env.AGENXY_DB ?? path.join(process.cwd(), '..', 'data', 'agenxy.db');
const sqlite = new Database(file);
sqlite.pragma('journal_mode = WAL');
sqlite.pragma('foreign_keys = ON');
export const db = drizzle(sqlite, { schema });
export { schema };
