import { Injectable } from '@nestjs/common';
import { RefreshTokens } from '../database/database.types';
import { Insertable } from 'kysely';
import { type DbExecutor } from '../database/database.module';
import { BaseRepository } from '../database/base.repository';
import { v7 as uuidv7 } from 'uuid';

@Injectable()
export class RefreshTokensRepository extends BaseRepository {
  findByIdForUpdate(id: string, db?: DbExecutor) {
    return this.executor(db).selectFrom('refresh_tokens')
      .selectAll()
      .where('id', '=', id)
      .forUpdate()
      .executeTakeFirst();
  }

  markAsUsed(id: string, db?: DbExecutor) {
    return this.executor(db).updateTable('refresh_tokens')
      .set({ used_at: new Date() })
      .where('id', '=', id)
      .execute();
  }

  revokeFamily(familyId: string, db?: DbExecutor) {
    return this.executor(db).updateTable('refresh_tokens')
      .set({ revoked_at: new Date() })
      .where('family_id', '=', familyId)
      .where('revoked_at', 'is', null)
      .execute();
  }

  revokeByUser(userId: string, db?: DbExecutor) {
    return this.executor(db).updateTable('refresh_tokens')
      .set({ revoked_at: new Date() })
      .where('user_id', '=', userId)
      .where('revoked_at', 'is', null)
      .execute();
  }

  create(data: Insertable<RefreshTokens>, db?: DbExecutor) {
    const createData: Insertable<RefreshTokens> = {
      ...data,
      id: data.id ?? uuidv7()
    }
    return this.executor(db).insertInto('refresh_tokens')
      .values(createData)
      .execute();
  }
}