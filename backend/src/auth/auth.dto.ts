import { IsEmail, IsNotEmpty, MinLength } from 'class-validator'
import { Transform } from 'class-transformer'

export class LoginRequestDto {
  @IsNotEmpty()
  @MinLength(255)
  @Transform(({ value }) => (typeof value == 'string' ? value.trim().toLowerCase() : value))
  @IsEmail()
  email!: string;

  @IsNotEmpty()
  password!: string
}