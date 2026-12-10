import { Insertable, Selectable } from 'kysely';
import type { Users } from '../../database/database.types';

export type UserRecord = Selectable<Users>;
export type SafeUser = Omit<UserRecord, 'password'>;
export type NewUser = Insertable<Users>;
export type CreateUserInput = {
  username: string;
  email: string;
  password: string;
}