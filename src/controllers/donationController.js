// src/controllers/donationController.js
import { getConnection } from '../config/database.js';
import { successResponse, errorResponse } from '../utils/response.js';

const createDonation = async (req, res) => {
  try {
    const { campaign_id, amount, message } = req.body;
    const user_id = req.user.id;
    const userRole = req.user.role;

    if (userRole !== 'donatur') {
      return errorResponse(res, "Hanya Donatur yang dapat melakukan donasi", 403);
    }

    if (!campaign_id || !amount || amount <= 0) {
      return errorResponse(res, "Campaign ID dan amount wajib diisi dengan benar", 400);
    }

    const conn = await getConnection();
    try {
      const [result] = await conn.query(
        `INSERT INTO donations (campaign_id, user_id, amount, message) 
         VALUES (?, ?, ?, ?)`,
        [campaign_id, user_id, amount, message]
      );

      // Update current_amount di campaign
      await conn.query(
        `UPDATE campaigns SET current_amount = current_amount + ? WHERE id = ?`,
        [amount, campaign_id]
      );

      return successResponse(res, "Donasi berhasil! Terima kasih.", {
        id: result.insertId,
        campaign_id,
        amount,
        message
      }, 201);
    } finally {
      conn.release();
    }
  } catch (error) {
    console.error(error);
    return errorResponse(res, "Gagal melakukan donasi");
  }
};

const getMyDonations = async (req, res) => {
  try {
    const user_id = req.user.id;
    const conn = await getConnection();
    try {
      const [rows] = await conn.query(`
        SELECT d.*, c.title as campaign_title 
        FROM donations d
        JOIN campaigns c ON d.campaign_id = c.id
        WHERE d.user_id = ?
        ORDER BY d.created_at DESC
      `, [user_id]);

      return successResponse(res, "Riwayat donasi berhasil diambil", rows);
    } finally {
      conn.release();
    }
  } catch (error) {
    return errorResponse(res, "Gagal mengambil riwayat donasi");
  }
};

const getCampaignDonations = async (req, res) => {
  try {
    const { campaign_id } = req.params;
    const conn = await getConnection();
    try {
      const [rows] = await conn.query(`
        SELECT d.*, u.name as donor_name 
        FROM donations d 
        JOIN users u ON d.user_id = u.id 
        WHERE d.campaign_id = ? 
        ORDER BY d.created_at DESC
      `, [campaign_id]);
      
      return successResponse(res, "Riwayat donasi campaign berhasil diambil", rows);
    } finally {
      conn.release();
    }
  } catch (error) {
    return errorResponse(res, "Gagal mengambil riwayat donasi campaign");
  }
};

export { 
  createDonation, 
  getMyDonations, 
  getCampaignDonations 
};