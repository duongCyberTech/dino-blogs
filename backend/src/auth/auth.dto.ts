import { IsEmail, IsNotEmpty, MinLength, IsString, MaxLength } from 'class-validator'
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
}

export interface LoginResponseDto {
  accessToken: string;
}