import { Body, Controller, DefaultValuePipe, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { BlogsService } from './blogs.service';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import { CreateBlogDto } from './blogs.dto';
import { JwtAuthGuard } from '../../auth/guards/auth.guard';
import { PaginationOptionsSchema, type PaginationOptions } from '../../database/paginator';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';

@ApiTags('Blogs')
@Controller('blogs')
export class BlogsController {
  constructor(private readonly blogsService: BlogsService) { }

  @Post()
  @UseGuards(JwtAuthGuard)
  createBlogs(
    @CurrentUser('sub') user_id: string,
    @Body() data: CreateBlogDto
  ) {
    return this.blogsService.createNewBlogs({
      ...data,
      author_id: user_id
    });
  }

  @Get()
  getBlogs(
    @Query('search', new DefaultValuePipe("")) search: string,
    @Query(new ZodValidationPipe(PaginationOptionsSchema)) options: PaginationOptions
  ) {
    return this.blogsService.fetchBlogs(search, options);
  }

  @Get(':id')
  getBlog(
    @Param('id') id: string
  ) {
    return this.blogsService.findBlogById(id);
  }
}
