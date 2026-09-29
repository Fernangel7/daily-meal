const buildApp = require('./app');
const env = require('./config/env');
const migrate = require('./db/migrate');

async function start() {
  migrate();
  const app = buildApp();

  try {
    await app.listen({ port: env.PORT, host: env.HOST });
    console.log(`Servidor iniciado en http://${env.HOST}:${env.PORT}`);
    console.log(`Documentacion Swagger UI disponible en http://${env.HOST}:${env.PORT}/docs`);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

start();
