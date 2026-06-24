// src/routes/milestone.js
import express from 'express';
import { 
  createMilestone, 
  getCampaignMilestones, 
  updateMilestone, 
  deleteMilestone, 
  verifyMilestone 
} from '../controllers/milestoneController.js';
import { verifyToken } from '../middlewares/auth.js';

const router = express.Router();

// Fundraiser Routes
router.post('/', verifyToken, createMilestone);
router.put('/:id', verifyToken, updateMilestone);
router.delete('/:id', verifyToken, deleteMilestone);

// Umum
router.get('/:campaign_id', getCampaignMilestones);

// Verifikasi (Admin & Verifikator)
router.put('/:id/verify', verifyToken, verifyMilestone);

export default router;