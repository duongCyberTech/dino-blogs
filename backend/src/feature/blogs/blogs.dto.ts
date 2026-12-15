import { IsEnum, IsNotEmpty, IsOptional, IsString, IsUUID, MaxLength } from "class-validator";
import type { BlogStatus } from "../../database/database.types";

export class CreateBlogDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  title!: string;

  @IsNotEmpty()
  @IsString()
  content!: string;

  @IsNotEmpty()
  @IsUUID()
  topic_id!: string;

  @IsOptional()
  @IsEnum(["published", "draft"])
  status?: BlogStatus = 'published';
}