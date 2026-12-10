import { Injectable } from '@nestjs/common';
import 
import { UsersRepository } from './users.repository';
import { CreateUserInput } from './users.types';

@Injectable()
export class UsersService {
  constructor(
    private readonly usersRepository: UsersRepository
  ) {}

  async createUser(input: CreateUserInput) {

  }


}