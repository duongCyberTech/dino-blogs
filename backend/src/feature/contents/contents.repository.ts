import { Injectable } from "@nestjs/common";
import { BaseRepository } from "../../database/base.repository";
import { Content, NewContent } from "./contents.types";
import { DbExecutor } from "../../database/database.module";
import { v7 as uuidv7 } from "uuid";

@Injectable()
export class ContentRepositoty extends BaseRepository {
  createContent(data: NewContent, db?: DbExecutor): Promise<Content | undefined> {
    return this.executor(db)
      .insertInto('contents')
      .values({ ...data, id: uuidv7() })
      .returningAll()
      .executeTakeFirst();
  }

  fetchContentsOfSection(section_id: string, db?: DbExecutor): Promise<Content[]> {
    return this.executor(db)
      .selectFrom('contents')
      .selectAll()
      .where('section_id', '=', section_id)
      .execute();
  }
}