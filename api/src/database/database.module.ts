import { Global, Module } from '@nestjs/common';
import { Pool, types } from 'pg';

// PostgreSQL BIGINT identifiers are safely represented as numbers for this application's ID range.
types.setTypeParser(20, (value) => Number(value));

export const PG_POOL = 'PG_POOL';
@Global()
@Module({
  providers: [{
    provide: PG_POOL,
    useFactory: () => new Pool({
      connectionString: process.env.DATABASE_URL || 'postgresql://areal_hr:areal_hr_2026_secret@db:5432/areal_hr',
      max: Number(process.env.DB_POOL_SIZE || 10),
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
      ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
    }),
  }],
  exports: [PG_POOL],
})
export class DatabaseModule {}
