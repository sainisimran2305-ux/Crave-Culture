import { Router } from 'express';
import {
  getBlogs,
  getBlogBySlug,
  getGallery,
  getTestimonials,
  getSettings,
  updateSettings,
  submitContact,
  getContactMessages,
  updateContactStatus,
  subscribeNewsletter,
  getNewsletterSubscribers,
  getAdminOverview,
} from '../controllers/contentController.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();

// Public content
router.get('/blogs', getBlogs);
router.get('/blogs/:slug', getBlogBySlug);
router.get('/gallery', getGallery);
router.get('/testimonials', getTestimonials);
router.get('/settings', getSettings);
router.post('/contact', submitContact);
router.post('/newsletter', subscribeNewsletter);

// Admin endpoints
router.get('/admin/overview', requireAuth, requireAdmin, getAdminOverview);
router.get('/admin/messages', requireAuth, requireAdmin, getContactMessages);
router.patch('/admin/messages/:id', requireAuth, requireAdmin, updateContactStatus);
router.get('/admin/subscribers', requireAuth, requireAdmin, getNewsletterSubscribers);
router.patch('/admin/settings', requireAuth, requireAdmin, updateSettings);

export default router;
