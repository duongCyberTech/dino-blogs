import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import type { CloudinaryResourceType } from '../../cloudinary/cloudinary.types';

const CLOUDINARY_RESOURCE_TYPES: readonly CloudinaryResourceType[] = [
  'image',
  'video',
] as const;

export class SignMediaItemDto {
  @ApiProperty({
    example: '0195f1a2-7b3c-7d4e-8f5a-6b7c8d9e0f1a',
    maxLength: 128,
    description: 'Client-generated identifier used to map the signed params back to a local file',
  })
  @IsNotEmpty()
  @IsString()
  @MaxLength(128)
  clientId!: string;

  @ApiProperty({
    enum: CLOUDINARY_RESOURCE_TYPES,
    example: 'image',
    description: 'Cloudinary resource type for the upload',
  })
  @IsNotEmpty()
  @IsIn(CLOUDINARY_RESOURCE_TYPES)
  resourceType!: CloudinaryResourceType;
}

export class SignMediaBatchDto {
  @ApiProperty({
    type: [SignMediaItemDto],
    minItems: 1,
    maxItems: 20,
    description: 'List of media files to generate signed Cloudinary upload parameters for',
  })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(20)
  @ValidateNested({ each: true })
  @Type(() => SignMediaItemDto)
  files!: SignMediaItemDto[];
}

export interface CreateAssetInput {
  public_id: string;
  version: number;
  signature: string;
  url: string;
  format: string;
  width: number;
  height: number;
  bytes: number;
}

export class CreateAssetDto implements CreateAssetInput {
  @IsNotEmpty()
  @IsString()
  public_id: string;

  @IsNotEmpty()
  @IsNumber()
  version: number;

  @IsNotEmpty()
  @IsString()
  signature: string;

  @IsNotEmpty()
  @IsString()
  url: string;

  @IsNotEmpty()
  @IsString()
  format: string;

  @IsNotEmpty()
  @IsNumber()
  width: number;

  @IsNotEmpty()
  @IsNumber()
  height: number;

  @IsNotEmpty()
  @IsNumber()
  bytes: number;
}