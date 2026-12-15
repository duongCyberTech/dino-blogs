import { Injectable } from "@nestjs/common";
import { BaseRepository } from "../../database/base.repository";
import { NewSection, Section } from "./sections.types";
import { DbExecutor } from "../../database/database.module";
import { v7 as uuidv7 } from "uuid";

@Injectable()
export class SectionsRepository extends BaseRepository {
  async create(data: NewSection, db?: DbExecutor): Promise<Section | undefined> {
    return this.executor(db)
      .insertInto('sections')
      .values({ ...data, id: uuidv7() })
      .returningAll()
      .executeTakeFirst();
  }

  async fetchSectionsOfBlog(blog_id: string): Promise<Section[]> {
    return this.db.selectFrom('sections')
      .selectAll()
      .where('blog_id', '=', blog_id)
      .execute();
  }
}