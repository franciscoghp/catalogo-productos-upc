import { randomUUID } from 'node:crypto';
import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';

/**
 * Los errores esperados (4xx) conservan su mensaje. Ante uno inesperado se
 * responde algo genérico con un identificador: el detalle técnico queda en el
 * log para soporte y no se entrega a quien hace la petición.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  constructor(private readonly adapterHost: HttpAdapterHost) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const { httpAdapter } = this.adapterHost;
    const response = host.switchToHttp().getResponse<unknown>();

    if (exception instanceof HttpException) {
      const body = exception.getResponse();
      httpAdapter.reply(
        response,
        typeof body === 'string'
          ? { statusCode: exception.getStatus(), message: body }
          : body,
        exception.getStatus(),
      );
      return;
    }

    const errorId = randomUUID();
    const error =
      exception instanceof Error ? exception : new Error(String(exception));
    this.logger.error(
      `errorId=${errorId} ${error.message} ${JSON.stringify(error)}`,
      error.stack,
    );

    const status = HttpStatus.INTERNAL_SERVER_ERROR;
    httpAdapter.reply(
      response,
      { statusCode: status, message: 'Error interno del servidor', errorId },
      status,
    );
  }
}
