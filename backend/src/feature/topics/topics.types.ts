import {
  Selectable,
  Insertable,
  Updateable
} from 'kysely'
import { z } from 'zod';
import { Timestamp, Topics } from '../../database/database.types'

export type Topic = Selectable<Topics>;
export type NewTopic = Omit<Insertable<Topics>, 'id'> & { id?: string };
export type UpdateTopic = Updateable<Topics>;
export type TopicNode = {
  id: string,
  title: string,
  content: string,
  depth: number,
  created_at?: Timestamp,
  updated_at?: Timestamp
}

export const TopicParamsSchema = z.object({
  from_node_id: z.string(),
  max_depth: z.coerce.number().int().min(1).default(1),
});

export type TopicParams = z.infer<typeof TopicParamsSchema>;

export interface CreateTopicInput {
  title: string;
  content: string;
  user_id: string;
  parent_topic_id?: string | null | undefined;
}