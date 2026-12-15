import { Insertable, Selectable, Updateable } from "kysely";
import { Sections } from "../../database/database.types";
import { Content } from "../contents/contents.types";

export type NewSection = Omit<Insertable<Sections>, 'id'>;
export type Section = Selectable<Sections>;
export type UpdateSection = Updateable<Sections>;

export type SectionWithContent = Section & {
  contents: Content[];
}