import { Injectable } from '@nestjs/common';

import { type DbExecutor } from '../../database/database.module';
import { NewTopic, Topic } from './topics.types';
import { v7 as uuidv7 } from 'uuid';
import { BaseRepository } from '../../database/base.repository';
import { PaginatedResult, PaginationOptions } from '../../database/paginator';

@Injectable()
export class TopicRepository extends BaseRepository {

  create(data: NewTopic, db?: DbExecutor): Promise<Topic | undefined> {
    return this.executor(db).insertInto('topics')
      .values({ ...data, id: data.id ?? uuidv7() })
      .returningAll()
      .executeTakeFirst();
  }

  async fetchTopics(options?: PaginationOptions, db?: DbExecutor): Promise<PaginatedResult<Topic>> {
    const qb = this.executor(db)
      .selectFrom('topics')
      .selectAll()
      .orderBy('created_at', 'desc')
      .orderBy('id', 'desc')

    return this.paginate(qb, options);
  }

  findTopicsByAuthor(user_id: string, options?: PaginationOptions, db?: DbExecutor): Promise<PaginatedResult<Topic>> {
    const qb = this.executor(db).selectFrom('topics')
      .selectAll()
      .where('user_id', '=', user_id)
      .orderBy('created_at', 'desc')
      .orderBy('id', 'desc')

    return this.paginate(qb, options);
  }
}