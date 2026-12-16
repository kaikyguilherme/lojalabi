import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.js';
import { uploadImage, uploadCsv } from '../middlewares/upload.js';
import {
  listPublic, listAdmin, createProduct, updateProduct, deleteProduct, importCsv,
} from '../controllers/productController.js';

const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);
const router = Router();

// Público
router.get('/', wrap(listPublic));

// Protegidas por JWT
router.get('/admin/list', requireAuth, wrap(listAdmin));
router.post('/import', requireAuth, uploadCsv.single('file'), wrap(importCsv));
router.post('/', requireAuth, uploadImage.single('image'), wrap(createProduct));
router.put('/:id', requireAuth, uploadImage.single('image'), wrap(updateProduct));
router.delete('/:id', requireAuth, wrap(deleteProduct));

export default router;