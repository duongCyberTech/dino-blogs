import { Insertable, Selectable, Updateable } from "kysely";
import { Assets } from "../database.types";

export type NewAsset = Omit<Insertable<Assets>, 'id'>
export type Asset = Selectable<Assets>;
export type UpdateAsset = Updateable<Assets>;