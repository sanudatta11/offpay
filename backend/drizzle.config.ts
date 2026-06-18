import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  dialect: 'sqlite',
  schema: './src/db/schema.ts',
  out: './drizzle/migrations',
  dbCredentials: {
    url: process.env.DATABASE_URL || '.wrangler/state/v3/d1/miniflare-D1DatabaseObject/*.sqlite'
  }
})
