import { Router } from 'express';
import { login } from '../controllers/authController.js';
import { loginLimiter } from '../middlewares/rateLimiters.js';

const router = Router();
router.post('/login', loginLimiter, (req, res, next) => login(req, res).catch(next));

export default router;