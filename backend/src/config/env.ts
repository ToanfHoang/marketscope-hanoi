import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

function getCurrentDir(): string {
  try {
    if (typeof import.meta !== 'undefined' && import.meta.url) {
      return path.dirname(fileURLToPath(import.meta.url));
    }
  } catch {
    // ignore in CJS bundle
  }
  return process.cwd();
}

const currentDir = getCurrentDir();
export const PROJECT_ROOT = path.resolve(currentDir, '..', '..', '..');

const envCandidates = [
  path.join(process.cwd(), '.env'),
  path.join(PROJECT_ROOT, '.env'),
];
for (const envFile of envCandidates) {
  if (fs.existsSync(envFile)) {
    dotenv.config({ path: envFile });
    break;
  }
}

function resolveDataDir(): string {
  const candidates = [
    path.join(process.cwd(), 'data'),
    path.join(PROJECT_ROOT, 'data'),
    path.resolve(currentDir, '..', '..', 'data'),
    '/var/task/data',
  ];
  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, 'geojson', 'hanoi_126_units.geojson'))) {
      return dir;
    }
  }
  return path.join(process.cwd(), 'data');
}

export const ENV = {
  PORT: Number(process.env.PORT ?? 4000),
  DATABASE_URL: (process.env.DATABASE_URL ?? '').trim(),
  DATA_DIR: resolveDataDir(),
};
