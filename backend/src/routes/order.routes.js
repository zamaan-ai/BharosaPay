import { Router } from 'express';
import * as orderController from '../controllers/order.controller.js';

const router = Router();

// Order CRUD & stats
router.post('/', orderController.createOrder);
router.get('/', orderController.listOrders);
router.get('/stats', orderController.getStats);
router.get('/whatsapp-logs', orderController.getWhatsAppLogs);
router.post('/test-whatsapp', orderController.testTwilioWhatsApp);
router.get('/:orderId', orderController.getOrder);

// State machine transitions
router.post('/:orderId/lock-escrow', orderController.lockEscrow);
router.post('/:orderId/pickup', orderController.markPickup);
router.post('/:orderId/out-for-delivery', orderController.markOutForDelivery);
router.post('/:orderId/verify-handover', orderController.verifyHandover);
router.post('/:orderId/reject-door', orderController.rejectAtDoor);
router.post('/:orderId/dispute', orderController.raiseDispute);

export default router;
