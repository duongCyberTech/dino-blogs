import { Injectable } from "@nestjs/common";
import { BaseRepository } from "./base.repository";
import { NestedSection, NewNestedSection, NewNestedSectionWithContent, NewSection, Section } from "../../feature/sections/sections.types";
import { DbExecutor } from "../database.const";
import { v7 as uuidv7 } from "uuid";
import { Insertable } from "kysely";
import { Contents, Sections, SectionTrees } from "../database.types";

@Injectable()
export class SectionsRepository extends BaseRepository {
  async create(data: NewSection, db?: DbExecutor): Promise<Section | undefined> {
    return await this.executor(db)
      .insertInto('sections')
      .values({ ...data, id: uuidv7() })
      .returningAll()
      .executeTakeFirst();
  }

  async insertMultiLevelSections(data: NewNestedSection[], db?: DbExecutor): Promise<Section[]> {
    if (data.length === 0) return [];

    const tx = this.executor(db);
    const sectionRows: Insertable<Sections>[] = [];
    const treeRows: Insertable<SectionTrees>[] = [];

    const walk = (nodes: NewNestedSection[], ancestors: string[]) => {
      for (const node of nodes) {
        const id = uuidv7();

        sectionRows.push({
          id,
          blog_id: node.blog_id,
          title: node.title,
          position: node.position,
        });

        // Self-link (depth 0)
        treeRows.push({
          section_id: id,
          subsection_id: id,
          depth: 0,
        });

        // Ancestor links (depth 1..N)
        for (let i = 0; i < ancestors.length; i++) {
          treeRows.push({
            section_id: ancestors[i],
            subsection_id: id,
            depth: ancestors.length - i,
          });
        }

        if (node.subsections?.length) {
          ancestors.push(id);
          walk(node.subsections, ancestors);
          ancestors.pop();
        }
      }
    };

    walk(data, []);

    const inserted = await tx
      .insertInto("sections")
      .values(sectionRows)
      .returningAll()
      .execute();

    await tx
      .insertInto("section_trees")
      .values(treeRows)
      .execute();

    return inserted;
  }

  async insertMultiSectionsWithContent(data: NewNestedSectionWithContent[], db?: DbExecutor) {
    if (data.length === 0) return [];

    const tx = this.executor(db);
    const sectionRows: Insertable<Sections>[] = [];
    const treeRows: Insertable<SectionTrees>[] = [];
    const contents: Insertable<Contents>[] = [];

    const walk = (nodes: NewNestedSectionWithContent[], ancestors: string[]) => {
      for (const node of nodes) {
        const id = uuidv7();

        sectionRows.push({
          id,
          blog_id: node.blog_id,
          title: node.title,
          position: node.position,
        });

        contents.push(
          ...(node?.contents || []).map((content) => ({
            ...content,
            id: uuidv7(),
            section_id: id,
          })),
        );

        // Self-link (depth 0)
        treeRows.push({
          section_id: id,
          subsection_id: id,
          depth: 0,
        });

        // Ancestor links (depth 1..N)
        for (let i = 0; i < ancestors.length; i++) {
          treeRows.push({
            section_id: ancestors[i],
            subsection_id: id,
            depth: ancestors.length - i,
          });
        }

        if (node.subsections?.length) {
          ancestors.push(id);
          walk(node.subsections, ancestors);
          ancestors.pop();
        }
      }
    };

    walk(data, []);

    const inserted = await tx
      .insertInto("sections")
      .values(sectionRows)
      .returningAll()
      .execute();

    await tx
      .insertInto("contents")
      .values(contents)
      .execute();

    await tx
      .insertInto("section_trees")
      .values(treeRows)
      .execute();

    return inserted;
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