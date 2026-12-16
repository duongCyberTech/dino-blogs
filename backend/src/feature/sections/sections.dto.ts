import { IsNotEmpty, IsNumber, IsOptional, IsString, IsUUID, MaxLength } from "class-validator";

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

export interface CreateSectionInput {
  title: string;
  blog_id: string;
  position: number;
  parent_section_id?: string;
}