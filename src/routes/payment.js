import express from 'express';
import { createPayment, handleNotification, checkPaymentStatus } from '../controllers/paymentController.js';
import { verifyToken } from '../middlewares/auth.js';

const router = express.Router();

router.post('/create', verifyToken, createPayment);
router.post('/notification', handleNotification); // Midtrans webhook, no auth
router.get('/status/:order_id', verifyToken, checkPaymentStatus);

export default router;