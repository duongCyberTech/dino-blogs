import { IsNotEmpty, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateTopicDto {
  @ApiProperty({
    example: 'System Design',
    maxLength: 255,
    description: 'Topic title',
  })
  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  title!: string;

  @ApiProperty({
    example: 'Notes and articles covering distributed systems and architecture.',
    description: 'Topic description or body content',
  })
  @IsNotEmpty()
  @IsString()
  content!: string;

  @ApiPropertyOptional({
    example: '0195f1a2-7b3c-7d4e-8f5a-6b7c8d9e0f1a',
    format: 'uuid',
    nullable: true,
    description: 'Optional parent topic UUID to nest this topic under',
  })
  @IsOptional()
  @IsUUID()
  parent_topic_id?: string | undefined | null;
}

export class TopicResponseDto {
  @ApiProperty({ format: 'uuid', example: '0195f1a2-7b3c-7d4e-8f5a-6b7c8d9e0f1a' })
  id!: string;

  @ApiProperty({ example: 'System Design' })
  title!: string;

  @ApiProperty({ example: 'Notes and articles covering distributed systems and architecture.' })
  content!: string;

  @ApiProperty({ format: 'uuid', example: '0195f1a2-1111-7222-8333-444455556666' })
  user_id!: string;

  @ApiProperty({ type: String, format: 'date-time', example: '2026-12-14T00:00:00.000Z' })
  created_at!: Date;

  @ApiProperty({ type: String, format: 'date-time', example: '2026-12-14T00:00:00.000Z' })
  updated_at!: Date;
}

export class TopicNodeResponseDto {
  @ApiProperty({ format: 'uuid', example: '0195f1a2-7b3c-7d4e-8f5a-6b7c8d9e0f1a' })
  id!: string;

  @ApiProperty({ example: 'Distributed Caching' })
  title!: string;

  @ApiProperty({ example: 'Redis, cache invalidation strategies, and write-through caches.' })
  content!: string;

  @ApiProperty({ example: 1, minimum: 1, description: 'Depth relative to the queried topic node' })
  depth!: number;

  @ApiPropertyOptional({ type: String, format: 'date-time', example: '2026-12-14T00:00:00.000Z' })
  updated_at?: Date;
}

export class PaginationMetaDto {
  @ApiProperty({ example: 1 })
  page!: number;

  @ApiProperty({ example: 10 })
  limit!: number;

  @ApiProperty({ example: 42 })
  total!: number;

  @ApiProperty({ example: 5 })
  totalPages!: number;

  @ApiProperty({ example: true })
  hasNextPage!: boolean;

  @ApiProperty({ example: false })
  hasPrevPage!: boolean;
}

export class PaginatedTopicsResponseDto {
  @ApiProperty({ type: [TopicResponseDto] })
  data!: TopicResponseDto[];

  @ApiProperty({ type: PaginationMetaDto })
  meta!: PaginationMetaDto;
}