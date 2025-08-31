import { Pool, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import ws from 'ws';
import * as schema from '@shared/schema';

// Configure Neon to use the ws WebSocket implementation.  This must be
// executed before any connections are made.
neonConfig.webSocketConstructor = ws;

// When running locally without a database configured, we avoid throwing an
// exception so that the application can fall back to in‑memory storage.  If
// a DATABASE_URL is provided, a real database connection will be used.
let pool: Pool | null = null;
let db: any = {};

if (process.env.DATABASE_URL) {
  pool = new Pool({ connectionString: process.env.DATABASE_URL });
  db = drizzle({ client: pool, schema });
} else {
  // Provide stub methods that throw if called.  These methods should never
  // be invoked when using the in‑memory storage layer.
  const errorFn = () => {
    throw new Error(
      'Database is not configured. Set DATABASE_URL or use the in‑memory storage.',
    );
  };
  db = {
    select: errorFn,
    insert: errorFn,
    update: errorFn,
    delete: errorFn,
  };
}

export { pool, db };