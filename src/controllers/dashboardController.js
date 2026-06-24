// src/controllers/dashboardController.js
import { getConnection } from '../config/database.js';
import { successResponse, errorResponse } from '../utils/response.js';

const getFundraiserDashboard = async (req, res) => {
  try {
    const userId = req.user.id;

    const conn = await getConnection();
    try {
      // Data Campaign milik Fundraiser
      const [campaigns] = await conn.query(`
        SELECT * FROM campaigns 
        WHERE fundraiser_id = ? 
        ORDER BY created_at DESC
      `, [userId]);

      // Total dana terkumpul & dicairkan
      const [totals] = await conn.query(`
        SELECT 
          COALESCE(SUM(current_amount), 0) as total_raised,
          COALESCE(SUM(disbursed_amount), 0) as total_disbursed
        FROM campaigns 
        WHERE fundraiser_id = ?
      `, [userId]);

      return successResponse(res, "Dashboard Fundraiser berhasil diambil", {
        total_campaigns: campaigns.length,
        total_raised: totals[0].total_raised,
        total_disbursed: totals[0].total_disbursed,
        campaigns: campaigns
      });
    } finally {
      conn.release();
    }
  } catch (error) {
    console.error(error);
    return errorResponse(res, "Gagal mengambil dashboard fundraiser");
  }
};

const getDonaturDashboard = async (req, res) => {
  try {
    const userId = req.user.id;

    const conn = await getConnection();
    try {
      // Total donasi yang pernah dilakukan
      const [totalDonation] = await conn.query(`
        SELECT 
          COALESCE(SUM(amount), 0) as total_donated,
          COUNT(*) as total_donations
        FROM donations 
        WHERE user_id = ?
      `, [userId]);

      // Riwayat donasi terbaru (5 terakhir)
      const [recentDonations] = await conn.query(`
        SELECT d.*, c.title as campaign_title, c.status as campaign_status
        FROM donations d
        JOIN campaigns c ON d.campaign_id = c.id
        WHERE d.user_id = ?
        ORDER BY d.created_at DESC 
        LIMIT 5
      `, [userId]);

      return successResponse(res, "Dashboard Donatur berhasil diambil", {
        total_donated: totalDonation[0].total_donated,
        total_donations: totalDonation[0].total_donations,
        recent_donations: recentDonations
      });
    } finally {
      conn.release();
    }
  } catch (error) {
    console.error(error);
    return errorResponse(res, "Gagal mengambil dashboard donatur");
  }
};

export { 
  getFundraiserDashboard, 
  getDonaturDashboard 
};