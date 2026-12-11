import { IsEmail, IsNotEmpty, MinLength, IsString, MaxLength, IsOptional, IsBoolean } from 'class-validator'
import { Transform } from 'class-transformer'

export class LoginRequestDto {
  @IsNotEmpty()
  @MaxLength(255)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsEmail()
  email!: string;

  @IsNotEmpty()
  @IsString()
  password!: string

  @IsOptional()
  @IsBoolean()
  rememberMe?: boolean;
}

export class RegisterDto {
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @MinLength(3)
  @MaxLength(50)
  username!: string;

  @IsNotEmpty()
  @MaxLength(255)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsEmail()
  email!: string;

  @IsNotEmpty()
  @IsString()
  @MinLength(8)
  password!: string
}

export interface LoginResponseDto {
  accessToken: string;
}