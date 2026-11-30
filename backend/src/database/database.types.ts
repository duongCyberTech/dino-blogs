import { Generated } from 'kysely';

export interface PostTable {
  id: Generated<number>;
  title: string;
  body: string;
}

export interface Database {
  posts: PostTable;
}
