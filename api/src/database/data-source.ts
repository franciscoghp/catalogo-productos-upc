import { config } from 'dotenv';
import { DataSource } from 'typeorm';
import { ENV_FILE_PATH } from '../config/env';
import { buildTypeOrmOptions } from './typeorm.options';

// Punto de entrada de la CLI de TypeORM, que no pasa por el arranque de Nest
config({ path: ENV_FILE_PATH });

export default new DataSource(buildTypeOrmOptions(process.env.DATABASE_URL!));
