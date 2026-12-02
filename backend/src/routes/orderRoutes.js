import { Router } from 'express';
import {
  getPaymentConfig,
  createOrder,
  verifyRazorpayPayment,
  trackOrder,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
} from '../controllers/orderController.js';
import { optionalAuth, requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/payment-config', getPaymentConfig);
router.post('/', optionalAuth, createOrder);
router.post('/verify-razorpay', verifyRazorpayPayment);
router.get('/track/:orderCode', trackOrder);
router.get('/my', requireAuth, getMyOrders);

// Admin order routes
router.get('/', requireAuth, requireAdmin, getAllOrders);
router.patch('/:id/status', requireAuth, requireAdmin, updateOrderStatus);

export default router;
