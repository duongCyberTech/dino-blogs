import { ConflictException, Injectable } from '@nestjs/common';
import { UsersRepository } from '../../database/repositories/users.repository';
import { CreateUserInput } from './users.types';

@Injectable()
export class UsersService {
  constructor(
    private readonly usersRepository: UsersRepository,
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