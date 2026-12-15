import { Module } from '@nestjs/common';
import { TopicsService } from './topics.service';
import { TopicsController } from './topics.controller';
import { TopicRepository } from './repositories/topics.repository';
import { TopicTreesRepository } from './repositories/topic_trees.repository';

@Module({
  controllers: [TopicsController],
  providers: [
    TopicsService,
    TopicRepository,
    TopicTreesRepository
  ],
  exports: [TopicTreesRepository]
})
export class TopicsModule { }
