import { Injectable } from "@nestjs/common";
import { BaseRepository } from "../../../database/base.repository";
import { DbExecutor } from "../../../database/database.module";
import { sql } from "kysely";
import { TopicNode } from "../topics.types";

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
      await trx.insertInto('topic_trees')
        .columns(['topic_id', 'subtopic_id', 'depth'])
        .expression((eb) => 
          eb.selectFrom('topic_trees')
            .select((eb) => [
              'topic_id',
              eb.val(nodeId).as('subtopic_id'),
              sql<number>`depth + 1`.as('depth'),
            ])
            .where('subtopic_id', '=', parentId),
        ).executeTakeFirstOrThrow();
    }
  }

  findRootOfNode(
    node_id: string,
    db?: DbExecutor
  ): Promise<TopicNode | undefined> {
    return this.executor(db)
      .selectFrom('topic_trees')
      .innerJoin('topics', 'topics.id', 'topic_trees.topic_id')
      .select([
        'id',
        'title',
        'content',
        'updated_at',
        'created_at',
        'depth'
      ])
      .where('topic_trees.subtopic_id', '=', node_id)
      .orderBy('depth', 'desc')
      .limit(1)
      .$castTo<TopicNode>()
      .executeTakeFirst();
  }

  async isRootTopicOfAuthor(
    node_id: string,
    user_id: string,
    db?:DbExecutor
  ): Promise<boolean> {
    const row = await this.executor(db)
      .selectFrom('topic_trees')
      .innerJoin('topics', 'topics.id', 'topic_trees.topic_id')
      .select('user_id')
      .where('topic_trees.subtopic_id', '=', node_id)
      .orderBy('depth', 'desc')
      .limit(1)
      .executeTakeFirst();

    return row?.user_id === user_id;
  }
}