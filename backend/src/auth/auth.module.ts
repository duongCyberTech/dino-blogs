import { Module } from "@nestjs/common";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { UsersModule } from "../feature/users/users.module";
import { PasswordHashUtil } from "./utils/password-hash.util";
import { RefreshTokensRepository } from "./refresh_tokens.repository";

@Module({
  imports: [UsersModule],
  controllers: [AuthController],
  providers: [AuthService, PasswordHashUtil, RefreshTokensRepository],
})
export class AuthModule { }