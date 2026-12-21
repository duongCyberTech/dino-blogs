import { BadRequestException, Injectable } from '@nestjs/common';
import { BlogsRepository } from '../../database/repositories/blogs.repository';
import { NewBlog } from './blogs.types';
import type { CreateBlogPipelineInput } from './blogs.dto';
import { PaginationOptions } from '../../database/types/paginator';
import { TopicTreesRepository } from '../../database/repositories/topic_trees.repository';

@Injectable()
export class BlogsService {
  constructor(
    private readonly blogsRepo: BlogsRepository,
    private readonly topicTreesRepository: TopicTreesRepository,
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

  }

  async fetchBlogs(search: string, options?: PaginationOptions) {
    return this.blogsRepo.fetchBlogs(search, options);
  }

  async findBlogById(id: string) {
    return this.blogsRepo.findById(id);
  }
}
