import { Inject, Injectable } from '@nestjs/common';
import { Insertable, Kysely } from 'kysely';
import { DbExecutor, KYSELY } from '../../database/database.module';
import type { DB, Users } from '../../database/database.types';

@Injectable()
export class UsersRepository {
  constructor(
    @Inject(KYSELY) private readonly db: Kysely<DB>
  ) {}

  create(data: Insertable<Users>, db: DbExecutor = this.db) {
    return db.insertInto('users')
      .values(data)
      .returningAll()
      .executeTakeFirst();
  }
}