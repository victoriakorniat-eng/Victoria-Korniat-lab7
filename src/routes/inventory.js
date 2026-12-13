import express, { Router } from 'express';
import { db } from '../db.js';
import { HttpError, methodNotAllowed } from '../errors.js';
import { upload, savePhoto, removePhoto } from '../upload.js';

const router = Router();

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Перетворює рядок із бази на те, що ми віддаємо клієнту
export function toDto(row, req) {
  const base = `${req.protocol}://${req.get('host')}`;
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    photo: row.photo_file ? `${base}/inventory/${row.id}/photo` : null,
  };
}

// Шукає річ за id, а якщо не знайшла, кидає помилку 404
async function findOr404(id) {
  const row = UUID.test(id)
    ? await db.oneOrNone('SELECT * FROM inventory WHERE id = $1', [id])
    : null;
  if (!row) {
    throw new HttpError(404, 'NOT_FOUND', 'Річ не знайдена');
  }
  return row;
}

// ---- GET /inventory ----
router.get('/', async (req, res) => {
  const rows = await db.any('SELECT * FROM inventory ORDER BY created_at');
  res.json(rows.map((row) => toDto(row, req)));
});

// ---- POST /inventory ----
router.post('/', upload.single('photo'), async (req, res) => {
  const body = req.body ?? {};
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const description = typeof body.description === 'string' ? body.description : '';

  if (!name) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Поле name обов’язкове');
  }
  if (name.length > 200) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'name довше за 200 символів');
  }

  const dir = req.app.get('photosDir');
  const photoFile = req.file ? await savePhoto(dir, req.file.buffer) : null;

  try {
    const row = await db.one(
      'INSERT INTO inventory (name, description, photo_file) VALUES ($1, $2, $3) RETURNING *',
      [name, description, photoFile]
    );
    res.status(201).location(`/inventory/${row.id}`).json(toDto(row, req));
  } catch (err) {
    await removePhoto(dir, photoFile);
    throw err;
  }
});
// ---- GET /inventory/:id ----
router.get('/:id', async (req, res) => {
  const row = await findOr404(req.params.id);
  res.json(toDto(row, req));
});
// ---- PATCH /inventory/:id ----
router.patch('/:id', express.json(), async (req, res) => {
  if (!req.is('application/json')) {
    throw new HttpError(415, 'UNSUPPORTED_MEDIA_TYPE', 'Очікується Content-Type: application/json');
  }

  const row = await findOr404(req.params.id);
  const body = req.body ?? {};
  const allowed = ['name', 'description'];
  const keys = Object.keys(body);

  if (keys.length === 0 || keys.some((key) => !allowed.includes(key))) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Дозволено змінювати лише name та description');
  }

  const name = 'name' in body ? String(body.name).trim() : row.name;
  const description = 'description' in body ? String(body.description) : row.description;

  if (!name) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'name не може бути порожнім');
  }

  const updated = await db.one(
    'UPDATE inventory SET name = $1, description = $2 WHERE id = $3 RETURNING *',
    [name, description, row.id]
  );
  res.json(toDto(updated, req));
});
// ---- GET /inventory/:id/photo ----
router.get('/:id/photo', async (req, res) => {
  const row = await findOr404(req.params.id);
  if (!row.photo_file) {
    throw new HttpError(404, 'PHOTO_NOT_FOUND', 'У речі немає фото');
  }
  res.sendFile(row.photo_file, { root: req.app.get('photosDir') });
});

// ---- PUT /inventory/:id/photo ----
router.put('/:id/photo', upload.single('photo'), async (req, res) => {
  const row = await findOr404(req.params.id);
  if (!req.file) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Потрібен файл у полі photo');
  }

  const dir = req.app.get('photosDir');
  const newFile = await savePhoto(dir, req.file.buffer);

  let updated;
  try {
    updated = await db.one(
      'UPDATE inventory SET photo_file = $1 WHERE id = $2 RETURNING *',
      [newFile, row.id]
    );
  } catch (err) {
    await removePhoto(dir, newFile);
    throw err;
  }

  await removePhoto(dir, row.photo_file);
  res.json(toDto(updated, req));
});
// ---- DELETE /inventory/:id ----
router.delete('/:id', async (req, res) => {
  const row = await findOr404(req.params.id);
  await db.none('DELETE FROM inventory WHERE id = $1', [row.id]);
  await removePhoto(req.app.get('photosDir'), row.photo_file);
  res.status(204).end();
});
// ===== сюди додаємо нові маршрути (над блоком 405) =====

// ===== 405 =====
router.all('/', methodNotAllowed('GET', 'POST'));
router.all('/:id', methodNotAllowed('GET', 'PATCH', 'DELETE'));

export default router;