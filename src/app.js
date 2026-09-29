const path = require('node:path');
const Fastify = require('fastify');
const fastifyStatic = require('@fastify/static');
const corsPlugin = require('./plugins/cors');
const jwtPlugin = require('./plugins/jwt');
const swaggerPlugin = require('./plugins/swagger');
const errorHandlerPlugin = require('./plugins/error-handler');

const authRoutes = require('./modules/auth/auth.routes');
const campusesRoutes = require('./modules/campuses/campuses.routes');
const usersRoutes = require('./modules/users/users.routes');
const storesRoutes = require('./modules/stores/stores.routes');
const categoriesRoutes = require('./modules/categories/categories.routes');
const productsRoutes = require('./modules/products/products.routes');
const ordersRoutes = require('./modules/orders/orders.routes');
const qrRoutes = require('./modules/qr/qr.routes');
const reviewsRoutes = require('./modules/reviews/reviews.routes');
const metricsRoutes = require('./modules/metrics/metrics.routes');

function buildApp() {
  const app = Fastify({
    logger: false
  });

  app.register(corsPlugin);
  app.register(jwtPlugin);
  app.register(swaggerPlugin);
  app.register(errorHandlerPlugin);

  // Servir frontend estático directamente
  app.register(fastifyStatic, {
    root: path.join(__dirname, '../frontend'),
    prefix: '/',
    decorateReply: false
  });

  app.get('/health', async () => {
    return { status: 'healthy', timestamp: new Date().toISOString() };
  });

  app.register(
    async (apiV1) => {
      apiV1.register(authRoutes, { prefix: '/auth' });
      apiV1.register(campusesRoutes, { prefix: '/campuses' });
      apiV1.register(usersRoutes, { prefix: '/users' });
      apiV1.register(storesRoutes, { prefix: '/stores' });
      apiV1.register(categoriesRoutes, { prefix: '/categories' });
      apiV1.register(productsRoutes, { prefix: '/products' });
      apiV1.register(ordersRoutes, { prefix: '/orders' });
      apiV1.register(qrRoutes, { prefix: '/qr' });
      apiV1.register(reviewsRoutes, { prefix: '/reviews' });
      apiV1.register(metricsRoutes, { prefix: '/metrics' });
    },
    { prefix: '/api/v1' }
  );

  return app;
}

module.exports = buildApp;
