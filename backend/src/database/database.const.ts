import { Kysely, Transaction } from "kysely";
import { DB as Database } from "./database.types";

export const KYSELY = Symbol('KYSELY');
export type DbExecutor = Kysely<Database> | Transaction<Database>;