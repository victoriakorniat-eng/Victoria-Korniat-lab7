import { Router } from 'express';
import { db } from '../db.js';
import { HttpError, methodNotAllowed } from '../errors.js';
import { toDto } from './inventory.js';

const router = Router();

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

router.get('/', async (req, res) => {
  const id = typeof req.query.id === 'string' ? req.query.id.trim() : '';
  if (!id) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Параметр id обов’язковий');
  }

  const row = UUID.test(id)
    ? await db.oneOrNone('SELECT * FROM inventory WHERE id = $1', [id])
    : null;
  if (!row) {
    throw new HttpError(404, 'NOT_FOUND', 'Річ не знайдена');
  }

  const includePhoto = ['on', 'true', '1'].includes(req.query.includePhoto);
  const dto = toDto(row, req);
  if (!includePhoto) {
    delete dto.photo;
  }
  res.json(dto);
});

router.all('/', methodNotAllowed('GET'));

export default router;