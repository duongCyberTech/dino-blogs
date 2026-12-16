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

export type MediaContent = {
  media_id: string;
  type: MediaType;
  caption?: string;
}

export type GridContent = {
  grids: number[][];
  data: {
    index: number,
    content: PlainContent | MediaContent
  }[]
}

export type TableContent = {
  headers: string[];
  rows: string[][];
  caption?: string;
}

export type ContentData = PlainContent | MediaContent | GridContent | TableContent;