import { Injectable } from "@nestjs/common";
import { type DbExecutor } from "../../database/database.module";
import { NewBlog, Blog, UpdateBlog } from "./blogs.types";
import { v7 as uuidv7 } from 'uuid';
import { BaseRepository } from "../../database/base.repository";
import { PaginatedResult, PaginationOptions } from "../../database/paginator";

@Injectable()
export class BlogsRepository extends BaseRepository {
  create(data: NewBlog, db?: DbExecutor): Promise<Blog | undefined> {
    return this.executor(db).insertInto('blogs')
      .values({ ...data, id: data.id ?? uuidv7() })
      .returningAll()
      .executeTakeFirst();
  }

  fetchBlogs(options?: PaginationOptions, db?: DbExecutor): Promise<PaginatedResult<Blog>> {
    const qb = this.executor(db)
      .selectFrom('blogs')
      .selectAll()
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