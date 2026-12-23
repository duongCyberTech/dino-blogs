import { IsArray, IsDefined, IsEnum, IsNotEmpty, IsObject, IsOptional, IsString, IsUUID, MaxLength, ValidateNested } from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import type { BlogStatus } from "../../database/database.types";
import { PaginationMetaDto } from "../../database/types/paginator";
import { CreateNestedSectionWithContentDto, type CreateNestedSectionWithContentInput } from "../sections/sections.dto";
import { Type } from "class-transformer";

export interface CreateBlogInput {
  title: string;
  content: string;
  topic_id: string;
  status?: BlogStatus;
}

export interface CreateBlogPipelineInput {
  author_id: string; // from JWT (`@CurrentUser('sub')`), never from the body
  blog: CreateBlogInput;
  sections: CreateNestedSectionWithContentInput[];
}

export class CreateBlogDto implements CreateBlogInput {
  @ApiProperty({
    example: "Getting Started with Distributed Systems",
    maxLength: 255,
    description: "Blog title",
  })
  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  title!: string;

  @ApiProperty({
    example: "An introduction to consensus algorithms, replication, and fault tolerance.",
    description: "Blog body content",
  })
  @IsNotEmpty()
  @IsString()
  content!: string;

  @ApiProperty({
    example: "0195f1a2-7b3c-7d4e-8f5a-6b7c8d9e0f1a",
    format: "uuid",
    description: "Root topic UUID owned by the author",
  })
  @IsNotEmpty()
  @IsUUID()
  topic_id!: string;

  @ApiPropertyOptional({
    enum: ["published", "draft"],
    default: "published",
    example: "published",
    description: "Publication status of the blog",
  })
  @IsOptional()
  @IsEnum(["published", "draft"])
  status?: BlogStatus = 'published';
}

export class CreateBlogPipelineDto implements Omit<CreateBlogPipelineInput, 'author_id'> {
  @ApiProperty({ type: () => CreateBlogDto, description: "Blog metadata and root content" })
  @IsDefined()
  @IsObject()
  @ValidateNested()
  @Type(() => CreateBlogDto)
  blog!: CreateBlogDto;

  @ApiProperty({ type: () => [CreateNestedSectionWithContentDto], description: "Nested sections with contents" })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateNestedSectionWithContentDto)
  sections!: CreateNestedSectionWithContentDto[];
}

export class BlogResponseDto {
  @ApiProperty({ format: "uuid", example: "0195f1a2-7b3c-7d4e-8f5a-6b7c8d9e0f1a" })
  id!: string;

  @ApiProperty({ example: "Getting Started with Distributed Systems" })
  title!: string;

  @ApiProperty({ example: "An introduction to consensus algorithms, replication, and fault tolerance." })
  content!: string;

  @ApiProperty({ format: "uuid", example: "0195f1a2-1111-7222-8333-444455556666" })
  author_id!: string;

  @ApiPropertyOptional({
    format: "uuid",
    nullable: true,
    example: "0195f1a2-7b3c-7d4e-8f5a-6b7c8d9e0f1a",
  })
  topic_id!: string | null;

  @ApiProperty({ enum: ["published", "draft"], example: "published" })
  status!: BlogStatus;

  @ApiPropertyOptional({
    type: String,
    format: "date-time",
    nullable: true,
    example: "2026-12-14T00:00:00.000Z",
  })
  created_at!: Date | null;

  @ApiPropertyOptional({
    type: String,
    format: "date-time",
    nullable: true,
    example: "2026-12-14T00:00:00.000Z",
  })
  updated_at!: Date | null;
}

export class PaginatedBlogsResponseDto {
  @ApiProperty({ type: [BlogResponseDto] })
  data!: BlogResponseDto[];

  @ApiProperty({ type: PaginationMetaDto })
  meta!: PaginationMetaDto;
}