import { IsArray, IsEnum, IsNotEmpty, IsNumber, IsObject, IsString, IsUUID, ValidateNested } from "class-validator";
import type { ContentTypes, Json, MediaType } from "../../database/database.types";
import { Type } from "class-transformer";
import type { ContentData } from "./contents.types";
import { CreateAssetDto, type CreateAssetInput } from "../media/media.dto";

// ---------- Pipeline input interfaces (mirror the DTOs below) ----------

export interface PlainContentInput {
  content: string;
}

export interface MediaContentInput {
  type: MediaType;
  caption: string;
  asset: CreateAssetInput;
}

export interface TableContentInput {
  headers: string[];
  rows: string[][];
}

export type GridItemInput =
  | { type: 'plain'; index: number; data: PlainContentInput }
  | { type: 'media'; index: number; data: MediaContentInput };

export interface GridContentInput {
  grid: number[][];
  items: GridItemInput[];
}

interface BaseNestedContentInput {
  position: number;
}

/**
 * Content inside the create-blog pipeline.
 * `section_id` is omitted because the section doesn't exist yet; the server assigns it.
 * Discriminated by `type` so `data` narrows automatically in the service.
 */
export type CreateNestedContentInput =
  | (BaseNestedContentInput & { type: 'plain'; data: PlainContentInput })
  | (BaseNestedContentInput & { type: 'media'; data: MediaContentInput })
  | (BaseNestedContentInput & { type: 'grid'; data: GridContentInput })
  | (BaseNestedContentInput & { type: 'table'; data: TableContentInput });

// ---------- DTOs ----------

export class PlainContentDto implements PlainContentInput {
  @IsNotEmpty()
  @IsString()
  content!: string;
}

export class MediaContentDto implements MediaContentInput {
  @IsNotEmpty()
  @IsEnum(['video', 'image'])
  type!: MediaType;

  @IsNotEmpty()
  @IsString()
  caption: string;

  @IsNotEmpty()
  @Type(() => Object)
  @IsObject()
  asset!: CreateAssetDto;
}

export class TableContentDto implements TableContentInput {
  @IsNotEmpty()
  @IsArray()
  headers!: string[];

  @IsNotEmpty()
  @IsArray()
  rows!: string[][];
}

export class GridItemDto {
  @IsNotEmpty()
  @IsEnum(['plain', 'media'])
  type!: 'plain' | 'media';

  @IsNotEmpty()
  @IsNumber()
  index!: number;

  @IsNotEmpty()
  @Type(() => Object)
  @IsObject()
  data!: PlainContentDto | MediaContentDto;
}

export class GridContentDto {
  @IsNotEmpty()
  @IsArray()
  grid!: number[][];

  @IsNotEmpty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => GridItemDto)
  items!: GridItemDto[];
}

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
  @IsObject()
  data!: PlainContentDto | MediaContentDto | GridContentDto | TableContentDto;
}

export interface CreateContentInput {
  position: number;
  section_id: string;
  type: ContentTypes;
  data: ContentData;
}