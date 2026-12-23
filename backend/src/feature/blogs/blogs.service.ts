import { BadRequestException, Inject, Injectable, InternalServerErrorException } from '@nestjs/common';
import { BlogsRepository } from '../../database/repositories/blogs.repository';
import { NewBlog } from './blogs.types';
import type { CreateBlogPipelineInput } from './blogs.dto';
import { PaginationOptions } from '../../database/types/paginator';
import { TopicTreesRepository } from '../../database/repositories/topic_trees.repository';
import { KYSELY } from '../../database/database.const';
import { DB } from '../../database/database.types';
import { Kysely } from 'kysely';
import { SectionsRepository } from '../../database/repositories/sections.repository';

@Injectable()
export class BlogsService {
  constructor(
    @Inject(KYSELY) private readonly db: Kysely<DB>,
    private readonly blogsRepo: BlogsRepository,
    private readonly topicTreesRepository: TopicTreesRepository,
    private readonly sectionRepo: SectionsRepository
  ) { }

  async createNewBlogs(data: NewBlog) {
    if (data.topic_id) {
      const isTopicOwner = await this.topicTreesRepository.isRootTopicOfAuthor(data.topic_id, data.author_id);
      console.log(`Topic ${data.topic_id}, author: ${data.author_id}, isOwner: ${isTopicOwner}`)
      if (!isTopicOwner) {
        throw new BadRequestException("Topic does not belong to author");
      }
    }
    return this.blogsRepo.create(data);
  }

  async createNewBlogInPipeline(data: CreateBlogPipelineInput) {
    const { blog, author_id, sections } = data;
    if (blog.topic_id) {
      const isTopicOwner = await this.topicTreesRepository.isRootTopicOfAuthor(blog.topic_id, author_id);
      if (!isTopicOwner) {
        throw new BadRequestException("Topic does not belong to author");
      }
    }

    return await this.db.transaction().execute(async (tx) => {
      const newBlog = await this.blogsRepo.create({ ...blog, author_id }, tx);
      if (!newBlog) {
        throw new InternalServerErrorException('Failed to create blog');
      }
      await this.sectionRepo.insertMultiSectionsWithContent(newBlog.id, sections, tx);
      return newBlog;
    });
  }

  async fetchBlogs(search: string, options?: PaginationOptions) {
    return this.blogsRepo.fetchBlogs(search, options);
  }

  async findBlogById(id: string) {
    return this.blogsRepo.findById(id);
  }
}
