import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { AuthenticatedRequest } from '../authenticated-request';
import { ALLOW_BODY_TOKEN_KEY } from '../decorators/allow-body-token.decorator';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { JwtPayload } from '../jwt-payload';

const WRITE_METHODS = ['POST', 'PUT', 'PATCH', 'DELETE'];

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly reflector: Reflector,
    private readonly config: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (this.isMarked(context, IS_PUBLIC_KEY)) return true;

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = this.extractToken(context, request);
    if (!token) {
      throw new UnauthorizedException('Falta el token de acceso');
    }

    try {
      request.user = await this.jwt.verifyAsync<JwtPayload>(token);
    } catch {
      throw new UnauthorizedException('Token inválido o expirado');
    }
    return true;
  }

  /**
   * La forma normal es Authorization: Bearer. El campo token del body es un
   * respaldo para el contrato del enunciado: solo si no llega el header, solo
   * en operaciones de escritura y mientras ALLOW_BODY_TOKEN no sea "false".
   */
  private extractToken(
    context: ExecutionContext,
    request: AuthenticatedRequest,
  ): string | undefined {
    const header = request.headers.authorization;
    if (header !== undefined) {
      const [scheme, token] = header.split(' ');
      return scheme === 'Bearer' ? token : undefined;
    }

    const isWrite =
      WRITE_METHODS.includes(request.method) ||
      this.isMarked(context, ALLOW_BODY_TOKEN_KEY);
    const enabled = this.config.get<string>('ALLOW_BODY_TOKEN') !== 'false';
    if (!isWrite || !enabled) return undefined;

    const body = request.body as { token?: unknown } | undefined;
    return typeof body?.token === 'string' ? body.token : undefined;
  }

  private isMarked(context: ExecutionContext, key: string): boolean {
    return (
      this.reflector.getAllAndOverride<boolean>(key, [
        context.getHandler(),
        context.getClass(),
      ]) === true
    );
  }
}
