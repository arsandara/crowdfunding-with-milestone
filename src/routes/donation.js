// src/routes/donation.js
import express from 'express';
import { createDonation, getMyDonations, getCampaignDonations } from '../controllers/donationController.js';
import { verifyToken } from '../middlewares/auth.js';

const router = express.Router();

router.post('/', verifyToken, createDonation);
router.get('/my', verifyToken, getMyDonations);           // Riwayat donasi saya
router.get('/:campaign_id', getCampaignDonations);        // Riwayat donasi per campaign

export default router;