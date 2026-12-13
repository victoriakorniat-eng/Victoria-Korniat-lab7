import path from 'node:path';
import { Router } from 'express';
import { methodNotAllowed } from '../errors.js';

const router = Router();
const publicDir = path.join(import.meta.dirname, '..', 'public');

router.get('/register', (req, res) => {
  res.sendFile('RegisterForm.html', { root: publicDir });
});

router.get('/search', (req, res) => {
  res.sendFile('SearchForm.html', { root: publicDir });
});

router.all('/register', methodNotAllowed('GET'));
router.all('/search', methodNotAllowed('GET'));

export default router;