import { Module } from "@nestjs/common";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { UsersModule } from "../feature/users/users.module";
import { PasswordHashUtil } from "./utils/password-hash.util";
import { RefreshTokensRepository } from "./refresh_tokens.repository";
import { PassportModule } from "@nestjs/passport";
import { JwtModule } from "@nestjs/jwt";
import { JwtStrategy } from "./strategies/jwt.strategy";

@Module({
  imports: [UsersModule, PassportModule, JwtModule.register({})],
  controllers: [AuthController],
  providers: [
    AuthService,
    PasswordHashUtil,
    RefreshTokensRepository,
    JwtStrategy,
  ],
})
export class AuthModule { }