import { Injectable } from "@nestjs/common";
import { BaseRepository } from "./base.repository";
import { NewSection, Section } from "../../feature/sections/sections.types";
import { DbExecutor } from "../database.module";
import { v7 as uuidv7 } from "uuid";

@Injectable()
export class SectionsRepository extends BaseRepository {
  async create(data: NewSection, db?: DbExecutor): Promise<Section | undefined> {
    return await this.executor(db)
      .insertInto('sections')
      .values({ ...data, id: uuidv7() })
      .returningAll()
      .executeTakeFirst();
  }

  async fetchSectionsOfBlog(blog_id: string): Promise<Section[]> {
    return this.db.selectFrom('sections')
      .selectAll()
      .where((eb: any) =>
        eb.not(
          eb.exists(
            eb.selectFrom('section_trees')
              .select(eb.lit(1).as('one'))
              .whereRef('subsection_id', '=', 'id')
              .where('depth', '>', 0)
          ),
        ),
      )
      .where('blog_id', '=', blog_id)
      .execute();
  }
}