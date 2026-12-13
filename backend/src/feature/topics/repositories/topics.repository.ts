import { Injectable } from '@nestjs/common';
import { type DbExecutor } from '../../../database/database.module';
import { NewTopic, Topic, TopicNode, TopicParams } from '../topics.types';
import { v7 as uuidv7 } from 'uuid';
import { BaseRepository } from '../../../database/base.repository';
import { PaginatedResult, PaginationOptions } from '../../../database/paginator';

@Injectable()
export class TopicRepository extends BaseRepository {

  create(data: NewTopic, db?: DbExecutor): Promise<Topic> {
    return this.executor(db).insertInto('topics')
      .values({ ...data, id: data.id ?? uuidv7() })
      .returningAll()
      .executeTakeFirstOrThrow();
  }

  async fetchTopics(
    options?: PaginationOptions,
    db?: DbExecutor
  ): Promise<PaginatedResult<Topic>> {
    const qb = this.executor(db)
      .selectFrom('topics')
      .selectAll()
      .orderBy('created_at', 'desc')
      .orderBy('id', 'desc')

    return this.paginate(qb, options);
  }

  fetchRootTopicsByAuthor(
    user_id: string,
    options?: PaginationOptions,
    db?: DbExecutor
  ): Promise<PaginatedResult<Topic>> {
    const qb = this.executor(db).selectFrom('topics')
      .selectAll()
      .where('user_id', '=', user_id)
      .where(eb =>
        eb.not(
          eb.exists(
            eb.selectFrom('topic_trees')
              .select(eb.lit(1).as('one'))
              .whereRef('topic_trees.subtopic_id', '=', 'topics.id')
              .where('topic_trees.depth', '>', 0),
          ),
        ),
      )
      .orderBy('created_at', 'desc')
      .orderBy('id', 'desc')

    return this.paginate(qb, options);
  }

  fetchTopicsFromNode(
    params: TopicParams,
    db?: DbExecutor
  ): Promise<Array<TopicNode>> {
    return this.executor(db)
      .selectFrom('topic_trees')
      .innerJoin('topics', 'topics.id', 'topic_trees.subtopic_id')
      .select([
        'topics.id',
        'topics.title',
        'topics.content',
        'topics.updated_at',
        'topic_trees.depth'
      ])
      .where('topic_trees.topic_id', '=', params?.from_node_id)
      .where('topic_trees.depth', '>', 0)
      .where('topic_trees.depth', '<=', params.max_depth)
      .$castTo<TopicNode>()
      .execute();
  }
}