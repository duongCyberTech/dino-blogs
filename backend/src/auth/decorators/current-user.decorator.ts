import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { TokenPayload } from '../auth.types';

export const CurrentUser = createParamDecorator(
  <K extends keyof TokenPayload>(
    field: K | undefined,
    ctx: ExecutionContext,
  ): TokenPayload | TokenPayload[K] => {
    const request = ctx.switchToHttp().getRequest<{ user: TokenPayload }>();
    return field ? request.user?.[field] : request.user;
  },
);