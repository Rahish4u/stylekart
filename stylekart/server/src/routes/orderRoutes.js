import { Router } from 'express';
import {
  createOrder, myOrders, getOrder, payOrder, cancelOrder, allOrders, updateOrderStatus,
} from '../controllers/orderController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = Router();
router.use(protect);

router.post('/', createOrder);
router.get('/mine', myOrders);
router.get('/', adminOnly, allOrders);
router.get('/:id', getOrder);
router.post('/:id/pay', payOrder);
router.patch('/:id/cancel', cancelOrder);
router.patch('/:id/status', adminOnly, updateOrderStatus);

export default router;