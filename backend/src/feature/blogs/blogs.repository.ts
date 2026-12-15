import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import { KYSELY, type DbExecutor } from "../../database/database.module";
import { NewBlog, Blog, UpdateBlog } from "./blogs.types";
import { v7 as uuidv7 } from 'uuid';
import { BaseRepository } from "../../database/base.repository";
import { PaginatedResult, PaginationOptions } from "../../database/paginator";
import { TopicTreesRepository } from "../topics/repositories/topic_trees.repository";

@Injectable()
export class BlogsRepository extends BaseRepository {

  constructor(
    @Inject(KYSELY) db: DbExecutor,
    private readonly topicTreesRepository: TopicTreesRepository,
  ) {
    super(db);
  }

  async create(data: NewBlog, db?: DbExecutor): Promise<Blog | undefined> {
    if (data.topic_id) {
      const isTopicOwner = await this.topicTreesRepository.isRootTopicOfAuthor(data.topic_id, data.author_id);
      if (!isTopicOwner) {
        throw new BadRequestException("Topic does not belong to author");
      }
    }

    return await this.executor(db).insertInto('blogs')
      .values({ ...data, id: uuidv7() })
      .returningAll()
      .executeTakeFirst();
  }

  fetchBlogs(options?: PaginationOptions, db?: DbExecutor): Promise<PaginatedResult<Blog>> {
    const qb = this.executor(db)
      .selectFrom('blogs')
      .selectAll()
      .where('status', '=', 'published')
      .orderBy('created_at', 'desc')
      .orderBy('id', 'desc');

    return this.paginate(qb, options);
  }

  findById(id: string, db?: DbExecutor): Promise<Blog | undefined> {
    return this.executor(db).selectFrom('blogs')
      .selectAll()
      .where('id', '=', id)
      .executeTakeFirst();
  }

  updateBlog(id: string, data: UpdateBlog, db?: DbExecutor): Promise<Blog | undefined> {
    return this.executor(db).updateTable('blogs')
      .set(data)
      .where('id', '=', id)
      .returningAll()
      .executeTakeFirst();
  }

  deleteBlog(id: string, db?: DbExecutor): Promise<Blog | undefined> {
    return this.executor(db).deleteFrom('blogs')
      .where('id', '=', id)
      .returningAll()
      .executeTakeFirst();
  }
}