import { Inject, Injectable } from '@nestjs/common';
import { TopicRepository } from './repositories/topics.repository';
import { CreateTopicInput, TopicParams } from './topics.types';
import { TopicTreesRepository } from './repositories/topic_trees.repository';
import { KYSELY, type DbExecutor } from '../../database/database.module';
import { Kysely } from 'kysely';
import { DB } from '../../database/database.types';
import { PaginationOptions } from '../../database/paginator';

@Injectable()
export class TopicsService {
  constructor(
    private readonly topic: TopicRepository,
    private readonly topic_tree: TopicTreesRepository,
    @Inject(KYSELY) private readonly db: Kysely<DB>,
  ) {}

  async createNewTopic(data: CreateTopicInput) {
    const { parent_topic_id, ...createData } = data;
    const node = await this.db.transaction().execute(async(tx) => {
      const currentNode = await this.topic.create(createData, tx);
      await this.topic_tree.insertNode(parent_topic_id ?? currentNode.id, currentNode.id, tx);
      return currentNode;
    });

    return node;
  }

  async getTopics(options: PaginationOptions) {
    return this.topic.fetchTopics(options);
  }

  async getTopicsByAuthor(user_id: string, options: PaginationOptions) {
    return await this.topic.fetchRootTopicsByAuthor(user_id, options);
  }

  async getTopicsFromNode(params: TopicParams) {
    return await this.topic.fetchTopicsFromNode(params);
  }
}
