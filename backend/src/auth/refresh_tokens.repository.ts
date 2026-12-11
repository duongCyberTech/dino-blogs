import { Inject, Injectable } from '@nestjs/common';
import { DB, RefreshTokens } from '../database/database.types';
import { Insertable, Kysely } from 'kysely';
import { DbExecutor, KYSELY } from '../database/database.module';

@Injectable()
export class RefreshTokensRepository {
  constructor(
    @Inject(KYSELY) private readonly db: Kysely<DB>
  ) { }

  findByIdForUpdate(id: string, db: DbExecutor = this.db) {
    return db.selectFrom('refresh_tokens')
      .selectAll()
      .where('id', '=', id)
      .forUpdate()
      .executeTakeFirst();
  }

  markAsUsed(id: string, db: DbExecutor = this.db) {
    return db.updateTable('refresh_tokens')
      .set({ used_at: new Date() })
      .where('id', '=', id)
      .execute();
  }

  revokeFamily(familyId: string, db: DbExecutor = this.db) {
    return db.updateTable('refresh_tokens')
      .set({ revoked_at: new Date() })
      .where('family_id', '=', familyId)
      .where('revoked_at', 'is', null)
      .execute();
  }

  revokeByUser(userId: string, db: DbExecutor = this.db) {
    return db.updateTable('refresh_tokens')
      .set({ revoked_at: new Date() })
      .where('user_id', '=', userId)
      .where('revoked_at', 'is', null)
      .execute();
  }

  create(data: Insertable<RefreshTokens>, db: DbExecutor = this.db) {
    return db.insertInto('refresh_tokens')
      .values(data)
      .execute();
  }
}