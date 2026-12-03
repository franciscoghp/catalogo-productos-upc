import {
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  HttpStatus,
  Post,
  Query,
} from '@nestjs/common';
import { AuthService, LoginResult } from './auth.service';
import { Public } from './decorators/public.decorator';
import { LoginDto } from './dto/login.dto';

@Public()
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() credentials: LoginDto): Promise<LoginResult> {
    return this.authService.login(credentials);
  }

  /**
   * NO RECOMENDADO: la contraseña viaja en la URL y queda en logs e historial.
   * Se mantiene porque lo define el enunciado; el front usa POST.
   */
  @Get('login')
  @Header('Cache-Control', 'no-store')
  @Header('Deprecation', 'true')
  loginByQuery(@Query() credentials: LoginDto): Promise<LoginResult> {
    return this.authService.login(credentials);
  }
}
