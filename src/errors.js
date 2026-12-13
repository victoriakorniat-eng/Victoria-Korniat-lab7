import multer from 'multer';

export class HttpError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export const methodNotAllowed = (...allowed) => (req, res) => {
  res.set('Allow', allowed.join(', '));
  throw new HttpError(
    405,
    'METHOD_NOT_ALLOWED',
    `Метод ${req.method} не підтримується. Дозволено: ${allowed.join(', ')}`
  );
};

export const notFound = () => {
  throw new HttpError(404, 'NOT_FOUND', 'Такого шляху не існує');
};

export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  let status = 500;
  let code = 'INTERNAL_ERROR';
  let message = 'Внутрішня помилка сервера';

  if (err instanceof HttpError) {
    status = err.status;
    code = err.code;
    message = err.message;
  } else if (err.type === 'entity.parse.failed') {
    status = 400;
    code = 'INVALID_JSON';
    message = 'Тіло запиту не є коректним JSON';
  } else if (err instanceof multer.MulterError) {
    status = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    code = 'UPLOAD_ERROR';
    message = status === 413 ? 'Файл завеликий (максимум 5 МБ)' : 'Некоректне завантаження файлу';
  } else {
    console.error(err);
  }

  res.status(status).json({ error: { code, message } });
}