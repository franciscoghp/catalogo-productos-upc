import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Public } from '../auth/decorators/public.decorator';

const DATABASE_TIMEOUT_MS = 2000;

export interface HealthReport {
  status: 'ok' | 'error';
  api: 'up';
  database: 'up' | 'down';
  timestamp: string;
}

/** Público para que Docker y los monitores puedan consultarlo. */
@Public()
@Controller('health')
export class HealthController {
  constructor(private readonly dataSource: DataSource) {}

  @Get()
  async check(): Promise<HealthReport> {
    const up = await this.pingDatabase();
    const report: HealthReport = {
      status: up ? 'ok' : 'error',
      api: 'up',
      database: up ? 'up' : 'down',
      timestamp: new Date().toISOString(),
    };
    // 503 para que el healthcheck marque el servicio como no sano
    if (!up) throw new ServiceUnavailableException(report);
    return report;
  }

  private async pingDatabase(): Promise<boolean> {
    let timer: NodeJS.Timeout | undefined;
    const timeout = new Promise<never>((_resolve, reject) => {
      timer = setTimeout(
        () => reject(new Error('timeout')),
        DATABASE_TIMEOUT_MS,
      );
    });
    try {
      await Promise.race([this.dataSource.query('SELECT 1'), timeout]);
      return true;
    } catch {
      return false;
    } finally {
      clearTimeout(timer);
    }
  }
}
