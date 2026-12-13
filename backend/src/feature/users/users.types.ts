import { Insertable, Selectable } from 'kysely';
import type { Users } from '../../database/database.types';

export const SAFE_USER_COLUMNS = [
  'id',
  'username',
  'email',
  'role',
  'created_at',
  'updated_at',
] as const;

export type UserRecord = Selectable<Users>;
export type SafeUser = Omit<UserRecord, 'password'>;
export type NewUser = Omit<Insertable<Users>, 'id'>;
export type CreateUserInput = {
  username: string;
  email: string;
  password: string;
}