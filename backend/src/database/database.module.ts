// database.module.ts
import { Global, Module } from '@nestjs/common';
import { Kysely, PostgresDialect, Transaction } from 'kysely';
import { Pool } from 'pg';
import { DB as Database } from './database.types';

export const KYSELY = Symbol('KYSELY');
export type DbExecutor = Kysely<Database> | Transaction<Database>;

@Global()
@Module({
  providers: [
    {
      provide: KYSELY,
      useFactory: () =>
        new Kysely<Database>({
          dialect: new PostgresDialect({
            pool: new Pool({
              connectionString: process.env.DATABASE_URL,
              max: 10,
            }),
          }),
        }),
    },
  ],
  exports: [KYSELY],
})
export class DatabaseModule {}