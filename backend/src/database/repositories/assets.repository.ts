import { v7 } from "uuid";
import { DbExecutor } from "../database.const";
import { NewAsset } from "../types/assets.types";
import { BaseRepository } from "./base.repository";
import { Injectable } from "@nestjs/common";
import type { Asset } from "../types/assets.types";

@Injectable()
export class AssetsRepository extends BaseRepository {
  create(data: NewAsset, db?: DbExecutor): Promise<Asset | undefined> {
    return this.executor(db)
      .insertInto('assets')
      .values({ ...data, id: v7() })
      .returningAll()
      .executeTakeFirst();
  }

  insertMany(data: NewAsset[], db?: DbExecutor): Promise<Asset[]> {
    return this.executor(db)
      .insertInto('assets')
      .values(data.map(x => ({
        ...x,
        id: v7(),
      })))
      .returningAll()
      .execute();
  }
}