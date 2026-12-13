import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import multer from 'multer';
import { fileTypeFromBuffer } from 'file-type';
import { HttpError } from './errors.js';

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
});

const EXT = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

export async function savePhoto(dir, buffer) {
  const type = await fileTypeFromBuffer(buffer);
  if (!type || !EXT[type.mime]) {
    throw new HttpError(400, 'INVALID_PHOTO', 'Дозволені лише JPEG, PNG, WebP і GIF');
  }
  const filename = randomUUID() + EXT[type.mime];
  await fs.writeFile(path.join(dir, filename), buffer);
  return filename;
}

export function removePhoto(dir, filename) {
  if (!filename) return Promise.resolve();
  return fs.rm(path.join(dir, filename), { force: true });
}