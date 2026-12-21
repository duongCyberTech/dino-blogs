import { IsArray, IsNotEmpty, IsNumber, IsObject, IsOptional, IsString, IsUUID, MaxLength, ValidateNested } from "class-validator";
import { CreateContentDto, type CreateNestedContentInput } from "../contents/contents.dto";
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

export class CreateNestedSectionWithContentDto {
  @IsNotEmpty()
  @IsString()
  title: string;

  @IsNotEmpty()
  @IsUUID()
  blog_id: string;

  @IsNotEmpty()
  @IsNumber()
  position: number;

  @IsOptional()
  @IsUUID()
  parent_section_id?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateContentDto)
  contents?: CreateContentDto[];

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