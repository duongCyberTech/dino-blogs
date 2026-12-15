import { Injectable } from '@nestjs/common';
import { BlogsRepository } from './blogs.repository';
import { NewBlog } from './blogs.types';
import { PaginationOptions } from '../../database/paginator';

@Injectable()
export class BlogsService {
  constructor(
    private readonly blogsRepo: BlogsRepository
  ) { }

  async createNewBlogs(data: NewBlog) {
    return this.blogsRepo.create(data);
  }

  async fetchBlogs(options?: PaginationOptions) {
    return this.blogsRepo.fetchBlogs(options);
  }

  async findBlogById(id: string) {
    return this.blogsRepo.findById(id);
  }
}
