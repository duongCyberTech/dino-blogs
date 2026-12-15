import { Injectable } from "@nestjs/common";
import { type DbExecutor } from "../../database/database.module";
import { NewBlog, Blog, UpdateBlog } from "./blogs.types";
import { v7 as uuidv7 } from 'uuid';
import { BaseRepository } from "../../database/base.repository";
import { PaginatedResult, PaginationOptions } from "../../database/paginator";
import { StringReference } from "kysely";
import { DB } from "../../database/database.types";
import { SearchQueryOptions } from "../../database/search-query";

@Injectable()
export class BlogsRepository extends BaseRepository {
  private readonly SEARCH_FIELDS: readonly StringReference<DB, 'blogs'>[] = ['title', 'content'];

  async create(data: NewBlog, db?: DbExecutor): Promise<Blog | undefined> {
    return await this.executor(db).insertInto('blogs')
      .values({ ...data, id: uuidv7() })
      .returningAll()
      .executeTakeFirst();
  }

  fetchBlogs(search: string, options?: PaginationOptions, db?: DbExecutor): Promise<PaginatedResult<Blog>> {
    const qb = this.executor(db)
      .selectFrom('blogs')
      .selectAll()
      .where('status', '=', 'published')
      .orderBy('created_at', 'desc')
      .orderBy('id', 'desc');

    const searchOptions: SearchQueryOptions<DB, "blogs"> = {
      search,
      columns: this.SEARCH_FIELDS
    }

    return this.paginate(
      this.searchQuery(qb, searchOptions),
      options
    );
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