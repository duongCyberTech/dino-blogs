import { Body, Controller, DefaultValuePipe, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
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
import { BlogsService } from './blogs.service';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import { BlogResponseDto, CreateBlogDto, CreateBlogPipelineDto, PaginatedBlogsResponseDto } from './blogs.dto';
import { JwtAuthGuard } from '../../auth/guards/auth.guard';
import { PaginationOptionsSchema, type PaginationOptions } from '../../database/types/paginator';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';

@ApiTags('Blogs')
@Controller('blogs')
export class BlogsController {
  constructor(private readonly blogsService: BlogsService) { }

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Create a new blog' })
  @ApiCreatedResponse({ type: BlogResponseDto, description: 'Blog created successfully' })
  @ApiBadRequestResponse({ description: 'Invalid blog payload or topic does not belong to author' })
  @ApiUnauthorizedResponse({ description: 'Missing or invalid bearer token' })
  createBlogs(
    @CurrentUser('sub') user_id: string,
    @Body() data: CreateBlogDto
  ) {
    return this.blogsService.createNewBlogs({
      ...data,
      author_id: user_id
    });
  }

  @Post('pipeline')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Create a blog with nested sections, contents, and assets' })
  @ApiCreatedResponse({ type: BlogResponseDto, description: 'Blog pipeline created successfully' })
  @ApiBadRequestResponse({ description: 'Invalid pipeline payload or topic does not belong to author' })
  @ApiUnauthorizedResponse({ description: 'Missing or invalid bearer token' })
  createBlogPipeline(
    @CurrentUser('sub') user_id: string,
    @Body() data: CreateBlogPipelineDto,
  ) {
    return this.blogsService.createNewBlogInPipeline({
      ...data,
      author_id: user_id,
    });
  }

  @Get()
  @ApiOperation({ summary: 'List published blogs with pagination' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1, description: 'Page number (1-indexed)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10, description: 'Items per page' })
  @ApiQuery({ name: 'search', required: false, type: String, description: 'Search term for blog title and content' })
  @ApiOkResponse({ type: PaginatedBlogsResponseDto, description: 'Paginated list of published blogs' })
  @ApiBadRequestResponse({ description: 'Invalid pagination query parameters' })
  getBlogs(
    @Query('search', new DefaultValuePipe("")) search: string,
    @Query(new ZodValidationPipe(PaginationOptionsSchema)) options: PaginationOptions
  ) {
    return this.blogsService.fetchBlogs(search, options);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a blog by ID' })
  @ApiParam({ name: 'id', format: 'uuid', description: 'Blog UUID' })
  @ApiOkResponse({ type: BlogResponseDto, description: 'Blog details' })
  getBlog(
    @Param('id') id: string
  ) {
    return this.blogsService.findBlogById(id);
  }
}
