import { Injectable } from "@nestjs/common";
import { BaseRepository } from "../../../database/base.repository";
import { DbExecutor } from "../../../database/database.module";
import { sql } from "kysely";

@Injectable()
export class TopicTreesRepository extends BaseRepository {
  async insertNode(
    nodeId: string,
    parentId?: string,
    db?: DbExecutor
  ): Promise<void> {
    const trx = this.executor(db);

    await trx.insertInto('topic_trees')
      .values({ 
        topic_id: nodeId,
        subtopic_id: nodeId,
        depth: 0  
      })
      .returningAll()
      .execute();

    if (parentId) {
      const result = await trx.insertInto('topic_trees')
        .columns(['topic_id', 'subtopic_id', 'depth'])
        .expression((eb) => 
          eb.selectFrom('topic_trees')
            .select((eb) => [
              'topic_id',
              eb.val(nodeId).as('subtopic_id'),
              sql<number>`depth + 1`.as('depth'),
            ]).where('subtopic_id', '=', parentId),
        ).executeTakeFirst();

      if (!result || result.numInsertedOrUpdatedRows === 0n) {
        throw new Error(`Parent topic ${parentId} not found in topic_trees`);
      }
    }
  }
}