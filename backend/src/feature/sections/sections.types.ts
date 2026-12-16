import { Insertable, Selectable, Updateable } from "kysely";
import { Sections } from "../../database/database.types";
import { Content, NewContent } from "../contents/contents.types";

export type NewSection = Omit<Insertable<Sections>, 'id'>;
export type Section = Selectable<Sections>;
export type UpdateSection = Updateable<Sections>;

export type NewNestedSection = NewSection & {
  subsections?: NewNestedSection[];
};

export type SectionWithContent = Section & {
  contents: Content[];
}

export type NestedSection = Section & {
  subsections: NestedSection[];
}

export type NestedSectionWithContent = Section & {
  subsections: NestedSectionWithContent[];
  contents: Content[];
}

export type NewNestedSectionWithContent = NewSection & {
  subsections?: NewNestedSectionWithContent[];
  contents?: NewContent[];
}