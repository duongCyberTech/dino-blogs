import { Injectable } from '@nestjs/common';
import { type DbExecutor } from '../../database/database.module';
import { BaseRepository } from '../../database/base.repository';
import { SAFE_USER_COLUMNS, SafeUser, NewUser, UserRecord } from './users.types';
import { v7 as uuidv7 } from 'uuid';

@Injectable()
export class UsersRepository extends BaseRepository {
  create(data: NewUser, db?: DbExecutor): Promise<SafeUser | undefined> {
    return this.executor(db).insertInto('users')
      .values({ ...data, id: uuidv7() })
      .returning(SAFE_USER_COLUMNS)
      .executeTakeFirst();
  }

  findByEmail(email: string, db?: DbExecutor): Promise<SafeUser | undefined> {
    return this.executor(db).selectFrom('users')
      .select(SAFE_USER_COLUMNS)
      .where('email', '=', email)
      .executeTakeFirst();
  }

  findAuthByEmail(email: string, db?: DbExecutor): Promise<UserRecord | undefined> {
    return this.executor(db)
      .selectFrom('users')
      .selectAll()
      .where('email', '=', email)
      .executeTakeFirst();
  }

  findById(id: string, db?: DbExecutor): Promise<SafeUser | undefined> {
    return this.executor(db).selectFrom('users')
      .select(SAFE_USER_COLUMNS)
      .where('id', '=', id)
      .executeTakeFirst();
  }

  findByUsername(username: string, db?: DbExecutor): Promise<SafeUser | undefined> {
    return this.executor(db).selectFrom('users')
      .select(SAFE_USER_COLUMNS)
      .where('username', '=', username)
      .executeTakeFirst();
  }
}