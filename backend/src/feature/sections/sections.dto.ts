import { IsArray, IsNotEmpty, IsNumber, IsOptional, IsString, IsUUID, MaxLength, ValidateNested } from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
  BaseNestedContentDto,
  GridNestedContentDto,
  MediaNestedContentDto,
  PlainNestedContentDto,
  TableNestedContentDto,
  type CreateNestedContentDto,
  type CreateNestedContentInput,
} from "../contents/contents.dto";
import { Type } from "class-transformer";

export class CreateSectionDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  title!: string;

  @IsNotEmpty()
  @IsUUID()
  blog_id!: string;

  @IsNotEmpty()
  @IsNumber()
  position!: number;

  @IsOptional()
  @IsUUID()
  parent_section_id?: string;
}

export class CreateNestedSectionWithContentDto implements CreateNestedSectionWithContentInput {
  @ApiProperty({ example: "Introduction", maxLength: 255 })
  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  title!: string;

  @ApiProperty({ example: 0 })
  @IsNotEmpty()
  @IsNumber()
  position!: number;

  @ApiPropertyOptional({ type: () => [BaseNestedContentDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BaseNestedContentDto, {
    discriminator: {
      property: "type",
      subTypes: [
        { value: PlainNestedContentDto, name: "plain" },
        { value: MediaNestedContentDto, name: "media" },
        { value: GridNestedContentDto, name: "grid" },
        { value: TableNestedContentDto, name: "table" },
      ],
    },
    keepDiscriminatorProperty: true,
  })
  contents?: CreateNestedContentDto[];

  @ApiPropertyOptional({ type: () => [CreateNestedSectionWithContentDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateNestedSectionWithContentDto)
  subsections?: CreateNestedSectionWithContentDto[];
}

/**
 * Section inside the create-blog pipeline.
 * `blog_id` and `parent_section_id` are omitted: the server assigns `blog_id`,
 * and the parent is implied by nesting under `subsections`.
 */
export interface CreateNestedSectionWithContentInput {
  title: string;
  position: number;
  contents?: CreateNestedContentInput[];
  subsections?: CreateNestedSectionWithContentInput[];
}

export interface CreateSectionInput {
  title: string;
  blog_id: string;
  position: number;
  parent_section_id?: string;
}