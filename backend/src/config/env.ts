import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const PROJECT_ROOT = path.resolve(__dirname, '..', '..', '..');
dotenv.config({ path: path.join(PROJECT_ROOT, '.env') });

function resolveDataDir(): string {
  const candidates = [
    path.join(process.cwd(), 'data'),
    path.join(PROJECT_ROOT, 'data'),
    path.resolve(__dirname, '..', '..', 'data'),
  ];
  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, 'geojson', 'hanoi_126_units.geojson'))) {
      return dir;
    }
  }
  return path.join(PROJECT_ROOT, 'data');
}

export const ENV = {
  PORT: Number(process.env.PORT ?? 4000),
  DATABASE_URL: (process.env.DATABASE_URL ?? '').trim(),
  DATA_DIR: resolveDataDir(),
};
