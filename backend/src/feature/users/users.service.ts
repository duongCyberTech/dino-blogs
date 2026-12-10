import { BadRequestException, ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersRepository } from './users.repository';
import { CreateUserInput, NewUser, SafeUser } from './users.types';
import type { UserRole } from '../../database/database.types';
import { LoginPayload } from '../../auth/auth.types';
import { PasswordHashUtil } from '../../auth/utils/password-hash.util';

@Injectable()
export class UsersService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly passwordHash: PasswordHashUtil
  ) { }

  async createUser(data: CreateUserInput) {
    const existingUser = await this.usersRepository.findByEmail(data.email);
    if (existingUser) {
      throw new ConflictException('This account has existed');
    }

    try {
      return await this.usersRepository.create(data);
    } catch (err: unknown) {
      // Handle race condition if two requests register the same email/username at once
      if (typeof err === 'object' && err !== null && 'code' in err && err.code === '23505') {
        throw new ConflictException('User already exists');
      }
      throw err;
    }
  }

  findAuthUserByEmail(email: string) {
    return this.usersRepository.findAuthByEmail(email);
  }
}