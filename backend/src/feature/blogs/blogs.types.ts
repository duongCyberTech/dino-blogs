import {
  Selectable,
  Insertable,
  Updateable
} from 'kysely';
import { Blogs } from '../../database/database.types';

export type NewBlog = Omit<Insertable<Blogs>, 'id' | 'created_at'>;
export type Blog = Selectable<Blogs>;
export type UpdateBlog = Omit<Updateable<Blogs>, 'id' | 'created_at'>;