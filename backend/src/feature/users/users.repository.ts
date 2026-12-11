import { Inject, Injectable } from '@nestjs/common';
import { Insertable, Kysely } from 'kysely';
import { DbExecutor, KYSELY } from '../../database/database.module';
import type { DB, Users } from '../../database/database.types';
import { SAFE_USER_COLUMNS, SafeUser, NewUser, UserRecord } from './users.types';

@Injectable()
export class UsersRepository {
  constructor(
    @Inject(KYSELY) private readonly db: Kysely<DB>
  ) { }

  create(data: NewUser, db: DbExecutor = this.db): Promise<SafeUser | undefined> {
    return db.insertInto('users')
      .values(data)
      .returning(SAFE_USER_COLUMNS)
      .executeTakeFirst();
  }

  findByEmail(email: string, db: DbExecutor = this.db): Promise<SafeUser | undefined> {
    return db.selectFrom('users')
      .select(SAFE_USER_COLUMNS)
      .where('email', '=', email)
      .executeTakeFirst();
  }

  findAuthByEmail(email: string, db: DbExecutor = this.db): Promise<UserRecord | undefined> {
    return db
      .selectFrom('users')
      .selectAll()
      .where('email', '=', email)
      .executeTakeFirst();
  }

  findById(id: string, db: DbExecutor = this.db): Promise<SafeUser | undefined> {
    return db.selectFrom('users')
      .select(SAFE_USER_COLUMNS)
      .where('id', '=', id)
      .executeTakeFirst();
  }

  findByUsername(username: string, db: DbExecutor = this.db): Promise<SafeUser | undefined> {
    return db.selectFrom('users')
      .select(SAFE_USER_COLUMNS)
      .where('username', '=', username)
      .executeTakeFirst();
  }
}