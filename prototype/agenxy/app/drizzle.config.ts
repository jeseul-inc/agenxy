import { defineConfig } from 'drizzle-kit';
import path from 'path';

export default defineConfig({
  dialect: 'sqlite',
  schema: './db/schema.ts',
  out: './db/migrations',
  dbCredentials: { url: process.env.AGENXY_DB ?? path.join(process.cwd(), '..', 'data', 'agenxy.db') },
});
