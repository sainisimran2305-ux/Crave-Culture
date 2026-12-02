import { Router } from 'express';
import {
  getMenu,
  getCuisineBySlug,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
} from '../controllers/menuController.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/', getMenu);
router.get('/cuisines/:slug', getCuisineBySlug);
router.post('/', requireAuth, requireAdmin, createMenuItem);
router.patch('/:id', requireAuth, requireAdmin, updateMenuItem);
router.delete('/:id', requireAuth, requireAdmin, deleteMenuItem);

export default router;
