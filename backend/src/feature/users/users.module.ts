import { Module } from "@nestjs/common";
import { UsersService } from "./users.service";
import { UsersRepository } from "./users.repository";

@Module({
  imports: [],
  controllers: [],
  providers: [UsersService, UsersRepository],
})
export class UsersModule { }