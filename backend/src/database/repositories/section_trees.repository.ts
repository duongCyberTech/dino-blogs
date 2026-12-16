import { sql } from "kysely";
import { BaseRepository } from "./base.repository";
import { DbExecutor } from "../database.module";

export class SectionTreesRepository extends BaseRepository {
  async createSectionTree(node_id: string, parent_node_id?: string, db?: DbExecutor): Promise<void> {
    const tx = this.executor(db);
    await tx.insertInto('section_trees')
      .values({
        section_id: node_id,
        subsection_id: node_id,
        depth: 0
      })
      .execute();

    if (parent_node_id) {
      await tx.insertInto('section_trees')
        .columns(['section_id', 'subsection_id', 'depth'])
        .expression((eb: any) =>
          eb.selectFrom('section_trees')
            .select((eb: any) => [
              'section_id',
              eb.val(node_id).as('subsection_id'),
              sql<number>`depth + 1`.as('depth'),
            ])
            .where('subsection_id', '=', parent_node_id)
        ).execute();
    }
  }
}