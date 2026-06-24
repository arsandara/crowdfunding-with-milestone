// src/routes/dashboard.js
import express from 'express';
import { getFundraiserDashboard, getDonaturDashboard } from '../controllers/dashboardController.js';
import { verifyToken } from '../middlewares/auth.js';

const router = express.Router();

router.get('/fundraiser', verifyToken, getFundraiserDashboard);
router.get('/donatur', verifyToken, getDonaturDashboard);   // ← Tambahan baru

export default router;