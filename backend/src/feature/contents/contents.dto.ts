import { IsEnum, IsNotEmpty, IsNumber, IsUUID } from "class-validator";
import type { ContentTypes, Json } from "../../database/database.types";
import { Type } from "class-transformer";
import type { ContentData } from "./contents.types";

export class CreateContentDto {
  @IsNotEmpty()
  @IsNumber()
  position!: number;

  @IsNotEmpty()
  @IsUUID()
  section_id!: string;

  @IsNotEmpty()
  @IsEnum(['plain', 'media', 'grid', 'table'])
  type!: ContentTypes;

  @IsNotEmpty()
  @Type(() => Object)
  data!: ContentData;
}

export interface CreateContentInput {
  position: number;
  section_id: string;
  type: ContentTypes;
  data: ContentData;
}