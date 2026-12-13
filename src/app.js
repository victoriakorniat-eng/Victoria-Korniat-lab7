import search from './routes/search.js';
import inventory from './routes/inventory.js';
import forms from './routes/forms.js';
import express from 'express';
import { notFound, errorHandler } from './errors.js';

export function createApp({ photosDir }) {
  const app = express();
  app.set('photosDir', photosDir);
  app.set('json spaces', 2);

  // ===== сюди додаємо маршрути =====
  app.use('/forms', forms);
  app.use('/inventory', inventory);
    app.use('/search', search);
  app.use(notFound);
  app.use(errorHandler);
  return app;
}