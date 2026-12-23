import { Equals, IsArray, IsDefined, IsEnum, IsIn, IsNotEmpty, IsNumber, IsObject, IsString, IsUUID, ValidateNested } from "class-validator";
import type { ContentTypes, MediaType } from "../../database/database.types";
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
  caption!: string;

  @IsDefined()
  @IsObject()
  @ValidateNested()
  @Type(() => CreateAssetDto)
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

export class BaseGridItemDto {
  @IsNotEmpty()
  @IsIn(['plain', 'media'])
  type!: 'plain' | 'media';

  @IsNotEmpty()
  @IsNumber()
  index!: number;
}

export class PlainGridItemDto extends BaseGridItemDto {
  @Equals('plain')
  declare type: 'plain';

  @IsDefined()
  @IsObject()
  @ValidateNested()
  @Type(() => PlainContentDto)
  data!: PlainContentDto;
}

export class MediaGridItemDto extends BaseGridItemDto {
  @Equals('media')
  declare type: 'media';

  @IsDefined()
  @IsObject()
  @ValidateNested()
  @Type(() => MediaContentDto)
  data!: MediaContentDto;
}

export type GridItemDto = PlainGridItemDto | MediaGridItemDto;

export class GridContentDto implements GridContentInput {
  @IsNotEmpty()
  @IsArray()
  grid!: number[][];

  @IsNotEmpty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BaseGridItemDto, {
    discriminator: {
      property: 'type',
      subTypes: [
        { value: PlainGridItemDto, name: 'plain' },
        { value: MediaGridItemDto, name: 'media' },
      ],
    },
    keepDiscriminatorProperty: true,
  })
  items!: GridItemDto[];
}

export class BaseNestedContentDto {
  @IsNotEmpty()
  @IsNumber()
  position!: number;

  @IsNotEmpty()
  @IsIn(['plain', 'media', 'grid', 'table'])
  type!: ContentTypes;
}

export class PlainNestedContentDto extends BaseNestedContentDto {
  @Equals('plain')
  declare type: 'plain';

  @IsDefined()
  @IsObject()
  @ValidateNested()
  @Type(() => PlainContentDto)
  data!: PlainContentDto;
}

export class MediaNestedContentDto extends BaseNestedContentDto {
  @Equals('media')
  declare type: 'media';

  @IsDefined()
  @IsObject()
  @ValidateNested()
  @Type(() => MediaContentDto)
  data!: MediaContentDto;
}

export class GridNestedContentDto extends BaseNestedContentDto {
  @Equals('grid')
  declare type: 'grid';

  @IsDefined()
  @IsObject()
  @ValidateNested()
  @Type(() => GridContentDto)
  data!: GridContentDto;
}

export class TableNestedContentDto extends BaseNestedContentDto {
  @Equals('table')
  declare type: 'table';

  @IsDefined()
  @IsObject()
  @ValidateNested()
  @Type(() => TableContentDto)
  data!: TableContentDto;
}

export type CreateNestedContentDto =
  | PlainNestedContentDto
  | MediaNestedContentDto
  | GridNestedContentDto
  | TableNestedContentDto;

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