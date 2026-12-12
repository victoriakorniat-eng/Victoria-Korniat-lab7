import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { Command, InvalidArgumentError } from 'commander';
import { db } from './db.js';
import { createApp } from './app.js';

function parsePort(value) {
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1 || n > 65535) {
    throw new InvalidArgumentError('порт має бути цілим числом від 1 до 65535');
  }
  return n;
}

const program = new Command();
program
  .name('inventory-service')
  .requiredOption('-H, --host <address>', 'адреса, на якій слухає сервер')
  .requiredOption('-p, --port <number>', 'порт сервера', parsePort)
  .requiredOption('-d, --photos-dir <path>', 'директорія для фото')
  .parse();

const opts = program.opts();
const photosDir = path.resolve(opts.photosDir);
fs.mkdirSync(photosDir, { recursive: true });

await db.one('SELECT 1 AS ok'); // якщо бази немає, програма впаде з помилкою тут

const app = createApp({ photosDir });
app.listen(opts.port, opts.host, () => {
  console.log(`Сервер: http://${opts.host}:${opts.port}, фото: ${photosDir}`);
});