import { Inject, Injectable } from '@nestjs/common';
import { SectionsRepository } from '../../database/repositories/sections.repository';
import { KYSELY } from '../../database/database.const';
import { Kysely } from 'kysely';
import { DB } from '../../database/database.types';
import { CreateSectionInput } from './sections.dto';
import { SectionTreesRepository } from '../../database/repositories/section_trees.repository';

@Injectable()
export class SectionsService {
  constructor(
    @Inject(KYSELY) private readonly db: Kysely<DB>,
    private readonly sectionRepo: SectionsRepository,
    private readonly sectionTreeRepo: SectionTreesRepository
  ) { }

  async createNewSection(newSectionData: CreateSectionInput) {
    try {
      return await this.db.transaction().execute(async (tx) => {
        const { parent_section_id, ...createData } = newSectionData;
        const node = await this.sectionRepo.create(createData, tx);
        if (!node) {
          throw new Error('Failed to create section');
        }

        await this.sectionTreeRepo.createSectionTree(node.id, parent_section_id, tx);

        return node;
      })
    } catch (error) {
      //
    }
  }

  async fetchRootSectionsOfBlog(blog_id: string) {
    return await this.sectionRepo.fetchSectionsOfBlog(blog_id);
  }
}