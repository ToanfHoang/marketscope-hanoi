import { createApp, ensureInitialized } from './app.js';
import { ENV } from './config/env.js';

async function bootstrap() {
  await ensureInitialized();
  const app = createApp();

  app.listen(ENV.PORT, () => {
    console.log(`[API] MarketScope Backend đang chạy tại http://localhost:${ENV.PORT}/api`);
  });
}

bootstrap().catch((err) => {
  console.error('[BOOT ERROR]', err);
  process.exit(1);
});
