// src/controllers/milestoneController.js
import { getConnection } from '../config/database.js';
import { successResponse, errorResponse } from '../utils/response.js';

const createMilestone = async (req, res) => {
  try {
    const { campaign_id, title, description, target_percentage, target_amount, due_date } = req.body;
    const userRole = req.user.role;

    if (userRole !== 'fundraiser') {
      return errorResponse(res, "Hanya Fundraiser yang dapat menambahkan milestone", 403);
    }

    const conn = await getConnection();
    try {
      const [result] = await conn.query(
        `INSERT INTO milestones 
         (campaign_id, title, description, target_percentage, target_amount, due_date) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [campaign_id, title, description, target_percentage, target_amount, due_date]
      );

      return successResponse(res, "Milestone berhasil ditambahkan", {
        id: result.insertId,
        ...req.body,
        status: 'pending'
      }, 201);
    } finally {
      conn.release();
    }
  } catch (error) {
    console.error(error);
    return errorResponse(res, "Gagal menambahkan milestone");
  }
};

const getCampaignMilestones = async (req, res) => {
  try {
    const { campaign_id } = req.params;
    const conn = await getConnection();
    try {
      const [rows] = await conn.query(
        'SELECT * FROM milestones WHERE campaign_id = ? ORDER BY target_percentage ASC',
        [campaign_id]
      );
      return successResponse(res, "Milestone berhasil diambil", rows);
    } finally {
      conn.release();
    }
  } catch (error) {
    return errorResponse(res, "Gagal mengambil milestone");
  }
};

const updateMilestone = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, target_percentage, target_amount, due_date } = req.body;
    const userRole = req.user.role;

    if (userRole !== 'fundraiser') {
      return errorResponse(res, "Hanya Fundraiser yang dapat mengupdate milestone", 403);
    }

    const conn = await getConnection();
    try {
      const [result] = await conn.query(
        `UPDATE milestones SET title=?, description=?, target_percentage=?, target_amount=?, due_date=? 
         WHERE id = ?`,
        [title, description, target_percentage, target_amount, due_date, id]
      );

      if (result.affectedRows === 0) {
        return errorResponse(res, "Milestone tidak ditemukan", 404);
      }

      return successResponse(res, "Milestone berhasil diupdate");
    } finally {
      conn.release();
    }
  } catch (error) {
    return errorResponse(res, "Gagal mengupdate milestone");
  }
};

const deleteMilestone = async (req, res) => {
  try {
    const { id } = req.params;
    const userRole = req.user.role;

    if (userRole !== 'fundraiser') {
      return errorResponse(res, "Hanya Fundraiser yang dapat menghapus milestone", 403);
    }

    const conn = await getConnection();
    try {
      const [result] = await conn.query(`DELETE FROM milestones WHERE id = ?`, [id]);

      if (result.affectedRows === 0) {
        return errorResponse(res, "Milestone tidak ditemukan", 404);
      }

      return successResponse(res, "Milestone berhasil dihapus");
    } finally {
      conn.release();
    }
  } catch (error) {
    return errorResponse(res, "Gagal menghapus milestone");
  }
};

const verifyMilestone = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const userRole = req.user.role;

    if (!['admin', 'verifikator'].includes(userRole)) {
      return errorResponse(res, "Hanya Admin atau Verifikator yang dapat memverifikasi milestone", 403);
    }

    const conn = await getConnection();
    try {
      const [milestoneRows] = await conn.query('SELECT * FROM milestones WHERE id = ?', [id]);

      if (milestoneRows.length === 0) {
        return errorResponse(res, "Milestone tidak ditemukan", 404);
      }

      const milestone = milestoneRows[0];

      await conn.query(`UPDATE milestones SET status = ? WHERE id = ?`, [status, id]);

      let disbursed = false;
        if (status === 'verified') {
          const [campaignRows] = await conn.query(
            'SELECT current_amount, disbursed_amount FROM campaigns WHERE id = ?',
            [milestone.campaign_id]
          );
          const campaign = campaignRows[0];
          const sisaDana = campaign.current_amount - campaign.disbursed_amount;

          if (milestone.target_amount > sisaDana) {
            return errorResponse(res, 
              `Dana tidak cukup untuk mencairkan milestone ini. Sisa dana tersedia: Rp ${Number(sisaDana).toLocaleString('id-ID')}`, 
              400
            );
          }

          await conn.query(`
            UPDATE campaigns 
            SET disbursed_amount = disbursed_amount + ? 
            WHERE id = ?
          `, [milestone.target_amount, milestone.campaign_id]);
          disbursed = true;
        }

      // Logic Campaign Status Otomatis
      const [milestones] = await conn.query(
        'SELECT COUNT(*) as total, SUM(CASE WHEN status = "verified" THEN 1 ELSE 0 END) as verified FROM milestones WHERE campaign_id = ?', 
        [milestone.campaign_id]
      );

      const totalMilestones = milestones[0].total;
      const verifiedMilestones = milestones[0].verified;

      if (totalMilestones > 0 && verifiedMilestones === totalMilestones) {
        await conn.query(`UPDATE campaigns SET status = 'completed' WHERE id = ?`, [milestone.campaign_id]);
      }

      return successResponse(res, `Milestone berhasil diubah status menjadi ${status}`, {
        milestone_id: id,
        status,
        disbursed,
        campaign_completed: verifiedMilestones === totalMilestones
      });
    } finally {
      conn.release();
    }
  } catch (error) {
    console.error(error);
    return errorResponse(res, "Gagal memverifikasi milestone");
  }
};

export { 
  createMilestone, 
  getCampaignMilestones, 
  updateMilestone, 
  deleteMilestone, 
  verifyMilestone 
};