import { buildApp } from './app.js';

const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? '0.0.0.0';
const dbPath = process.env.DB_PATH ?? 'data/usuarios.db';

const app = await buildApp({ dbPath, logger: true });

for (const sinal of ['SIGINT', 'SIGTERM']) {
  process.on(sinal, async () => {
    await app.close();
    process.exit(0);
  });
}

try {
  await app.listen({ port, host });
  app.log.info(`Swagger disponível em http://localhost:${port}/docs`);
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
