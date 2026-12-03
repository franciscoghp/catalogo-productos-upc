import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { ENV_FILE_PATH } from './config/env';
import { DatabaseModule } from './database/database.module';
import { LoadModule } from './load/load.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: ENV_FILE_PATH }),
    DatabaseModule,
    AuthModule,
    LoadModule,
  ],
})
export class AppModule {}
