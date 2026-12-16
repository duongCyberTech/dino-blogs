import { IsNotEmpty, IsNumber, IsObject, IsOptional, IsString, IsUUID, MaxLength, ValidateNested } from "class-validator";
import { CreateContentDto } from "../contents/contents.dto";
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

  @IsNotEmpty()
  @IsObject()
  @ValidateNested({ each: true })
  @Type(() => CreateContentDto)
  contents: CreateContentDto[];
}

export interface CreateSectionInput {
  title: string;
  blog_id: string;
  position: number;
  parent_section_id?: string;
}