import { Body, Controller, DefaultValuePipe, Get, Param, ParseUUIDPipe, Post, Query, UseGuards } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { TopicsService } from './topics.service';
import { JwtAuthGuard } from '../../auth/guards/auth.guard';
import {
  CreateTopicDto,
  PaginatedTopicsResponseDto,
  TopicNodeResponseDto,
  TopicResponseDto,
} from './topics.dto';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import type { PaginationOptions } from '../../database/types/paginator';
import { SearchOptionsSchema, type SearchOptions } from '../../database/types/search-query';
import type { TopicParams } from './topics.types';

@ApiTags('Topics')
@ApiBearerAuth('bearer')
@Controller('topics')
@UseGuards(JwtAuthGuard)
export class TopicsController {
  constructor(private readonly topicsService: TopicsService) { }

  @Post()
  @ApiOperation({ summary: 'Create a new topic' })
  @ApiCreatedResponse({ type: TopicResponseDto, description: 'Topic created successfully' })
  @ApiBadRequestResponse({ description: 'Invalid topic payload' })
  @ApiUnauthorizedResponse({ description: 'Missing or invalid bearer token' })
  createTopic(
    @CurrentUser('sub') user_id: string,
    @Body() data: CreateTopicDto
  ) {
    return this.topicsService.createNewTopic({ ...data, user_id });
  }

  @Get()
  @ApiOperation({ summary: 'List topics with pagination' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1, description: 'Page number (1-indexed)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10, description: 'Items per page' })
  @ApiQuery({ name: 'search', required: false, type: String, description: 'Search term for topic title and content' })
  @ApiOkResponse({ type: PaginatedTopicsResponseDto, description: 'Paginated list of topics' })
  @ApiUnauthorizedResponse({ description: 'Missing or invalid bearer token' })
  getRootTopics(
    @Query(new DefaultValuePipe({ limit: 10, page: 1 })) options: PaginationOptions,
    @Query(new ZodValidationPipe(SearchOptionsSchema)) query: SearchOptions
  ) {
    return this.topicsService.getTopics(query, options);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get subtopics descending from a topic node' })
  @ApiParam({ name: 'id', format: 'uuid', description: 'Root topic UUID' })
  @ApiQuery({
    name: 'max_depth',
    required: false,
    type: Number,
    example: 1,
    description: 'Maximum traversal depth from the topic node',
  })
  @ApiQuery({ name: 'search', required: false, type: String, description: 'Search term for topic title and content' })
  @ApiOkResponse({ type: TopicNodeResponseDto, isArray: true, description: 'Descendant topic nodes' })
  @ApiBadRequestResponse({ description: 'Invalid topic UUID' })
  @ApiUnauthorizedResponse({ description: 'Missing or invalid bearer token' })
  getTopicsFromNode(
    @Param('id', ParseUUIDPipe) id: string,
    @Query() params: TopicParams,
    @Query(new ZodValidationPipe(SearchOptionsSchema)) query: SearchOptions
  ) {
    return this.topicsService.getTopicsFromNode({ ...params, from_node_id: id }, query);
  }
}
