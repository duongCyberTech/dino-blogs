import { ForbiddenException, Inject, Injectable } from '@nestjs/common';
import { TopicRepository } from '../../database/repositories/topics.repository';
import { CreateTopicInput, TopicParams } from './topics.types';
import { TopicTreesRepository } from '../../database/repositories/topic_trees.repository';
import { KYSELY } from '../../database/database.const';
import { Kysely } from 'kysely';
import { DB } from '../../database/database.types';
import { PaginationOptions } from '../../database/types/paginator';
import { SearchOptions } from '../../database/types/search-query';

@Injectable()
export class TopicsService {
  constructor(
    private readonly topic: TopicRepository,
    private readonly topic_tree: TopicTreesRepository,
    @Inject(KYSELY) private readonly db: Kysely<DB>,
  ) { }

  async createNewTopic(data: CreateTopicInput) {
    const { parent_topic_id, ...createData } = data;

    const node = await this.db.transaction().execute(async (tx) => {
      if (parent_topic_id) {
        const isOfUser: boolean = await this.topic_tree.isRootTopicOfAuthor(
          parent_topic_id,
          createData.user_id,
          tx,
        );

        if (!isOfUser) {
          throw new ForbiddenException('User is not allowed!');
        }
      }

      const currentNode = await this.topic.create(createData, tx);
      await this.topic_tree.insertNode(currentNode.id, parent_topic_id ?? undefined, tx);
      return currentNode;
    });

    return node;
  }

  async getTopics(
    query: SearchOptions,
    options: PaginationOptions,
  ) {
    return this.topic.fetchTopics(query, options);
  }

  async getTopicsByAuthor(
    user_id: string,
    query: SearchOptions,
    options: PaginationOptions,
  ) {
    return await this.topic.fetchRootTopicsByAuthor(user_id, query, options);
  }

  async getTopicsFromNode(
    params: TopicParams,
    query: SearchOptions
  ) {
    return await this.topic.fetchTopicsFromNode(params, query);
  }
}
