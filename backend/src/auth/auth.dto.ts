import { IsEmail, IsNotEmpty, MinLength, IsString, MaxLength, IsOptional, IsBoolean } from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class LoginRequestDto {
  @ApiProperty({
    example: 'user@example.com',
    maxLength: 255,
    description: 'Registered user email address',
  })
  @IsNotEmpty()
  @MaxLength(255)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsEmail()
  email!: string;

  @ApiProperty({
    example: 'P@ssw0rd123',
    description: 'User account password',
  })
  @IsNotEmpty()
  @IsString()
  password!: string;

  @ApiPropertyOptional({
    example: true,
    default: true,
    description: 'Keep the refresh token cookie persistent across browser sessions',
  })
  @IsOptional()
  @IsBoolean()
  rememberMe?: boolean;
}

export class RegisterDto {
  @ApiProperty({
    example: 'dinodev',
    minLength: 3,
    maxLength: 50,
    description: 'Unique username',
  })
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @MinLength(3)
  @MaxLength(50)
  username!: string;

  @ApiProperty({
    example: 'user@example.com',
    maxLength: 255,
    description: 'User email address',
  })
  @IsNotEmpty()
  @MaxLength(255)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsEmail()
  email!: string;

  @ApiProperty({
    example: 'P@ssw0rd123',
    minLength: 8,
    description: 'Account password (minimum 8 characters)',
  })
  @IsNotEmpty()
  @IsString()
  @MinLength(8)
  password!: string;
}

export class LoginResponseDto {
  @ApiProperty({
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
    description: 'Short-lived JWT access token (15m)',
  })
  accessToken!: string;
}