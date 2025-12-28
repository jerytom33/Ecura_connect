import { drizzle } from 'drizzle-orm/neon-http';
import { neon } from '@neondatabase/serverless';
import * as schema from './schema';

// Connection factory for serverless HTTP-based queries
export function createDbConnection(connectionString: string) {
    // Use neon HTTP client (compatible with drizzle-orm/neon-http)
    const sql = neon(connectionString);
    return drizzle(sql, { schema });
}

// Export singleton instance (will be initialized in NestJS module)
export let db: ReturnType<typeof createDbConnection>;

export function initializeDb(connectionString: string) {
    db = createDbConnection(connectionString);
    return db;
}

// Export schema for use in services
export { schema };
