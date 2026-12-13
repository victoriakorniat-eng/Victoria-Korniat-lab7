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
// ===== сюди додаємо нові маршрути (над блоком 405) =====

// ===== 405 =====
router.all('/', methodNotAllowed('GET', 'POST'));
router.all('/:id', methodNotAllowed('GET', 'PATCH', 'DELETE'));

export default router;