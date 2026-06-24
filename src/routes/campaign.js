// src/routes/campaign.js
import express from 'express';
import { 
  createCampaign, 
  getAllCampaigns, 
  getCampaignById,
  getMyCampaigns,
  updateCampaign,
  deleteCampaign,
  updateCampaignStatus 
} from '../controllers/campaignController.js';
import { verifyToken } from '../middlewares/auth.js';

const router = express.Router();

router.post('/', verifyToken, createCampaign);
router.get('/', getAllCampaigns);
router.get('/my', verifyToken, getMyCampaigns);
router.get('/:id', getCampaignById);

router.put('/:id', verifyToken, updateCampaign);
router.delete('/:id', verifyToken, deleteCampaign);
router.put('/:id/status', verifyToken, updateCampaignStatus);   // Hanya admin

export default router;