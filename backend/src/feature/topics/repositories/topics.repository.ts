import { Injectable } from '@nestjs/common';
import { type DbExecutor } from '../../../database/database.module';
import { NewTopic, Topic, TopicNode, TopicParams } from '../topics.types';
import { v7 as uuidv7 } from 'uuid';
import { BaseRepository } from '../../../database/base.repository';
import { PaginatedResult, PaginationOptions } from '../../../database/paginator';
import { SearchOptions, SearchQueryOptions } from '../../../database/search-query';
import { DB } from '../../../database/database.types';
import { StringReference } from 'kysely';

@Injectable()
export class TopicRepository extends BaseRepository {
  private readonly SEARCH_FIELDS: readonly StringReference<DB, 'topics'>[] = ['topics.title', 'topics.content'];

  create(data: NewTopic, db?: DbExecutor): Promise<Topic> {
    return this.executor(db).insertInto('topics')
      .values({ ...data, id: data.id ?? uuidv7() })
      .returningAll()
      .executeTakeFirstOrThrow();
  }

  async fetchTopics(
    query?: SearchOptions,
    options?: PaginationOptions,
    db?: DbExecutor
  ): Promise<PaginatedResult<Topic>> {
    const qb = this.executor(db)
      .selectFrom('topics')
      .selectAll()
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
      .orderBy('id', 'desc');

    const searchOptions: SearchQueryOptions<DB, "topics"> = {
      ...query,
      columns: this.SEARCH_FIELDS
    }

    return this.paginate(
      this.searchQuery(qb, searchOptions),
      options
    );
  }

  fetchRootTopicsByAuthor(
    user_id: string,
    query?: SearchOptions,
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

    const searchOptions: SearchQueryOptions<DB, "topics"> = {
      ...query,
      columns: this.SEARCH_FIELDS
    }

    return this.paginate(
      this.searchQuery(qb, searchOptions),
      options
    );
  }

  fetchTopicsFromNode(
    params: TopicParams,
    query?: SearchOptions,
    db?: DbExecutor
  ): Promise<Array<TopicNode>> {
    const qb = this.executor(db)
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

    const searchOptions: SearchQueryOptions<DB, 'topic_trees' | 'topics'> = {
      ...query,
      columns: this.SEARCH_FIELDS,
    };

    return this.searchQuery(qb, searchOptions).execute();
  }
}