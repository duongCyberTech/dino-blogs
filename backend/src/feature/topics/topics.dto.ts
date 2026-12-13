import { IsNotEmpty, IsOptional, IsString, IsUUID, MaxLength } from "class-validator";
import { Timestamp } from "../../database/database.types";

export class CreateTopicDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  title!: string;

  @IsNotEmpty()
  @IsString()
  content!: string;

  @IsOptional()
  @IsUUID()
  parent_topic_id?: string | undefined | null;
}