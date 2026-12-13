import { Body, Controller, DefaultValuePipe, Get, Param, ParseUUIDPipe, Post, Query, UseGuards } from '@nestjs/common';
import { TopicsService } from './topics.service';
import { JwtAuthGuard } from '../../auth/guards/auth.guard';
import { CreateTopicDto } from './topics.dto';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import type { PaginationOptions } from '../../database/paginator';
import type { TopicParams } from './topics.types';

@Controller('topics')
@UseGuards(JwtAuthGuard)
export class TopicsController {
  constructor(private readonly topicsService: TopicsService) {}

  @Post()
  createTopic(
    @CurrentUser('sub') user_id: string,
    @Body() data: CreateTopicDto
  ) {
    return this.topicsService.createNewTopic({ ...data, user_id });
  }

  @Get()
  getRootTopics(
    @Query(new DefaultValuePipe({ limit: 10, page: 1 })) options: PaginationOptions
  ) {
    return this.topicsService.getTopics(options);
  }

  @Get(':id')
  getTopicsFromNode(
    @Param('id', ParseUUIDPipe) id: string,
    @Query() params: TopicParams
  ) {
    return this.topicsService.getTopicsFromNode({ ...params, from_node_id: id });
  }
}
