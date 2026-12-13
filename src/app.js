import express from 'express';
import { notFound, errorHandler } from './errors.js';

export function createApp({ photosDir }) {
  const app = express();
  app.set('photosDir', photosDir);
  app.set('json spaces', 2);

  // ===== сюди додаємо маршрути =====

  app.use(notFound);
  app.use(errorHandler);
  return app;
}