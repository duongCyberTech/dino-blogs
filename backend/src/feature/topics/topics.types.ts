import {
  Selectable,
  Insertable,
  Updateable
} from 'kysely'
import { Topics } from '../../database/database.types'

export type Topic = Selectable<Topics>;
export type NewTopic = Insertable<Topics>;
export type UpdateTopic = Updateable<Topics>;