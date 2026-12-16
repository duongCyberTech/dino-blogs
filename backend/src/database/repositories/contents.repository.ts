import { Injectable } from "@nestjs/common";
import { BaseRepository } from "./base.repository";
import { Content, NewContent } from "../../feature/contents/contents.types";
import { DbExecutor } from "../database.module";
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