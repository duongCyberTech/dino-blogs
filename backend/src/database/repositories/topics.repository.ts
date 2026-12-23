import { Inject, Injectable } from '@nestjs/common';
import { KYSELY, type DbExecutor } from '../database.const';
import { NewTopic, Topic, TopicNode, TopicParams } from '../../feature/topics/topics.types';
import { v7 as uuidv7 } from 'uuid';
import { BaseRepository } from './base.repository';
import { PaginatedResult, PaginationOptions } from '../types/paginator';
import { SearchOptions, SearchQueryOptions } from '../types/search-query';
import { DB } from '../database.types';
import { sql, StringReference } from 'kysely';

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
      .selectAll('topics')
      .select((eb) => [
        eb.exists(
          eb.selectFrom('topic_trees')
            .select(eb.lit(1).as('one'))
            .whereRef('topic_trees.topic_id', '=', 'topics.id')
            .where('topic_trees.depth', '=', 1)
        ).as('has_children'),
        eb
          .selectFrom('topic_trees')
          .select(sql<number>`count(*)::int`.as('count'))
          .whereRef('topic_trees.topic_id', '=', 'topics.id')
          .where('topic_trees.depth', '=', 1)
          .as('subtopic_count'),
      ])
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