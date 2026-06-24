// src/controllers/campaignController.js
import { getConnection } from '../config/database.js';
import { successResponse, errorResponse } from '../utils/response.js';

const createCampaign = async (req, res) => {
  try {
    const { title, description, target_amount, end_date, category } = req.body;
    const fundraiser_id = req.user.id;
    const userRole = req.user.role;

    if (userRole !== 'fundraiser') {
      return errorResponse(res, "Hanya Fundraiser yang dapat membuat campaign", 403);
    }

    const conn = await getConnection();
    try {
      const [result] = await conn.query(
        `INSERT INTO campaigns (title, description, fundraiser_id, target_amount, end_date, category, status) 
         VALUES (?, ?, ?, ?, ?, ?, 'draft')`,
        [title, description, fundraiser_id, target_amount, end_date, category]
      );

      return successResponse(res, "Campaign berhasil dibuat sebagai draft", {
        id: result.insertId,
        title,
        status: 'draft'
      }, 201);
    } finally { 
      conn.release(); 
    }
  } catch (error) {
    console.error(error);
    return errorResponse(res, "Gagal membuat campaign");
  }
};

const getAllCampaigns = async (req, res) => {
  try {
    const conn = await getConnection();
    try {
      const [rows] = await conn.query(`
        SELECT c.*, u.name as fundraiser_name 
        FROM campaigns c 
        JOIN users u ON c.fundraiser_id = u.id 
        ORDER BY c.created_at DESC
      `);
      return successResponse(res, "Data campaign berhasil diambil", rows);
    } finally { 
      conn.release(); 
    }
  } catch (error) {
    return errorResponse(res, "Gagal mengambil data campaign");
  }
};

const getCampaignById = async (req, res) => {
  try {
    const { id } = req.params;
    const conn = await getConnection();
    try {
      const [rows] = await conn.query(`
        SELECT c.*, u.name as fundraiser_name 
        FROM campaigns c 
        JOIN users u ON c.fundraiser_id = u.id 
        WHERE c.id = ?
      `, [id]);
      
      if (rows.length === 0) {
        return errorResponse(res, "Campaign tidak ditemukan", 404);
      }
      
      return successResponse(res, "Detail campaign berhasil diambil", rows[0]);
    } finally { 
      conn.release(); 
    }
  } catch (error) {
    return errorResponse(res, "Gagal mengambil detail campaign");
  }
};

const getMyCampaigns = async (req, res) => {
  try {
    const conn = await getConnection();
    try {
      const [rows] = await conn.query(`
        SELECT * FROM campaigns WHERE fundraiser_id = ? ORDER BY created_at DESC
      `, [req.user.id]);
      return successResponse(res, "Campaign saya berhasil diambil", rows);
    } finally { 
      conn.release(); 
    }
  } catch (error) {
    return errorResponse(res, "Gagal mengambil campaign saya");
  }
};

const updateCampaign = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, target_amount, end_date, category } = req.body;
    const userId = req.user.id;

    const conn = await getConnection();
    try {
      const [result] = await conn.query(
        `UPDATE campaigns SET title=?, description=?, target_amount=?, end_date=?, category=? 
         WHERE id=? AND fundraiser_id=?`,
        [title, description, target_amount, end_date, category, id, userId]
      );

      if (result.affectedRows === 0) {
        return errorResponse(res, "Campaign tidak ditemukan atau Anda tidak punya akses", 403);
      }

      return successResponse(res, "Campaign berhasil diupdate");
    } finally { 
      conn.release(); 
    }
  } catch (error) {
    return errorResponse(res, "Gagal mengupdate campaign");
  }
};

const deleteCampaign = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const conn = await getConnection();
    try {
      const [result] = await conn.query(
        `DELETE FROM campaigns WHERE id = ? AND fundraiser_id = ?`,
        [id, userId]
      );

      if (result.affectedRows === 0) {
        return errorResponse(res, "Campaign tidak ditemukan atau Anda tidak punya akses", 403);
      }

      return successResponse(res, "Campaign berhasil dihapus");
    } finally { 
      conn.release(); 
    }
  } catch (error) {
    return errorResponse(res, "Gagal menghapus campaign");
  }
};

const updateCampaignStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const userRole = req.user.role;

    if (userRole !== 'admin') {
      return errorResponse(res, "Hanya Admin yang dapat mengubah status campaign", 403);
    }

    const conn = await getConnection();
    try {
      await conn.query(`UPDATE campaigns SET status = ? WHERE id = ?`, [status, id]);
      return successResponse(res, `Status campaign diubah menjadi ${status}`);
    } finally { 
      conn.release(); 
    }
  } catch (error) {
    return errorResponse(res, "Gagal mengubah status campaign");
  }
};

export { 
  createCampaign, 
  getAllCampaigns, 
  getCampaignById,
  getMyCampaigns,
  updateCampaign,
  deleteCampaign,
  updateCampaignStatus 
};