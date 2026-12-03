import { resolve } from 'node:path';

/**
 * El .env vive en la raíz del repositorio, compartido con docker-compose.
 * Se resuelve desde este archivo y funciona igual en src/ (Jest) y en dist/.
 */
export const ENV_FILE_PATH = resolve(__dirname, '../../../.env');
