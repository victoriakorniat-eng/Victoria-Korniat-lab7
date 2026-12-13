import fs from 'node:fs';
import path from 'node:path';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yaml';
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
    const spec = YAML.parse(
    fs.readFileSync(path.join(import.meta.dirname, 'openapi.yaml'), 'utf8')
  );
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(spec));
  app.use('/forms', forms);
  app.use('/inventory', inventory);
    app.use('/search', search);
  app.use(notFound);
  app.use(errorHandler);
  return app;
}