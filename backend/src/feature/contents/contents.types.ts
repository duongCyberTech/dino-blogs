import { Insertable, Selectable, Updateable } from "kysely";
import { Contents } from "../../database/database.types";

export type NewContent = Omit<Insertable<Contents>, 'id'>
export type Content = Selectable<Contents>
export type ContentType = Content['type']
export type UpdateContent = Omit<Updateable<Contents>, 'id'>

export type PlainContent = {
  content: string;
}

export enum MediaType {
  VIDEO = 'video',
  IMAGE = 'image',
}

export enum GridItemType {
  PLAIN = 'plain',
  MEDIA = 'media',
}

export type MediaContent = {
  public_id: string;
  type: MediaType;
  caption?: string;
}

export type GridItem = {
  index: number;
  type: GridItemType;
  content: PlainContent | MediaContent;
}

export type GridContent = {
  grids: number[][];
  data: GridItem[];
}

export type TableContent = {
  headers: string[];
  rows: string[][];
  caption?: string;
}

export type ContentData = PlainContent | MediaContent | GridContent | TableContent;