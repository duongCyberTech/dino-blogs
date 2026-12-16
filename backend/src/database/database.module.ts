// database.module.ts
import { Global, Module } from '@nestjs/common';
import { Kysely, PostgresDialect, Transaction } from 'kysely';
import { Pool } from 'pg';
import { DB as Database } from './database.types';
import { UsersRepository } from './repositories/users.repository';
import { BlogsRepository } from './repositories/blogs.repository';
import { TopicRepository } from './repositories/topics.repository';
import { TopicTreesRepository } from './repositories/topic_trees.repository';
import { SectionsRepository } from './repositories/sections.repository';
import { SectionTreesRepository } from './repositories/section_trees.repository';
import { AssetsRepository } from './repositories/assets.repository';
import { ContentRepositoty } from './repositories/contents.repository';
import { RefreshTokensRepository } from './repositories/refresh_tokens.repository';
import { KYSELY } from './database.const';

const repositories = [
  UsersRepository,
  BlogsRepository,
  TopicRepository,
  TopicTreesRepository,
  SectionsRepository,
  SectionTreesRepository,
  AssetsRepository,
  ContentRepositoty,
  RefreshTokensRepository,
];

@Global()
@Module({
  providers: [
    {
      provide: KYSELY,
      useFactory: () =>
        new Kysely<Database>({
          dialect: new PostgresDialect({
            pool: new Pool({
              connectionString: process.env.DATABASE_URL,
              max: 10,
            }),
          }),
        }),
    },
    ...repositories,
  ],
  exports: [KYSELY, ...repositories],
})
export class DatabaseModule { }