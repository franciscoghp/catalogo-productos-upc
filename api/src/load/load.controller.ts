import { Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { Public } from '../auth/decorators/public.decorator';
import { LoadSummary } from './load-summary';
import { LoadService } from './load.service';

@Controller('load')
export class LoadController {
  constructor(private readonly loadService: LoadService) {}

  /** Sin token a propósito: el enunciado lo pide para facilitar la instalación. */
  @Public()
  @Post()
  @HttpCode(HttpStatus.OK)
  run(): Promise<LoadSummary> {
    return this.loadService.run();
  }
}
