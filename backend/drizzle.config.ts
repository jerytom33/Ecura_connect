import type { Config } from 'drizzle-kit';

export default {
    schema: './src/db/schema.ts',
    out: './drizzle',
    driver: 'pg',
    dbCredentials: {
        // Use DIRECT_URL for migrations (bypasses connection pooler)
        connectionString: process.env.DIRECT_URL || process.env.DATABASE_URL || '',
    },
    verbose: true,
    strict: true,
} satisfies Config;
