// src/models/milestoneModel.js
import { getConnection } from '../config/database.js';

const createMilestoneTable = async () => {
  const conn = await getConnection();
  try {
    await conn.query(`
      CREATE TABLE IF NOT EXISTS milestones (
        id INT AUTO_INCREMENT PRIMARY KEY,
        campaign_id INT NOT NULL,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        target_percentage INT NOT NULL,     -- contoh: 30, 60, 100
        target_amount DECIMAL(15,2),
        due_date DATE,
        status ENUM('pending', 'in_progress', 'completed', 'verified', 'failed') DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE
      )
    `);
    console.log('✅ Tabel milestones berhasil dibuat');
  } catch (error) {
    console.error('Error creating milestones table:', error.message);
  } finally {
    conn.release();
  }
};

export { createMilestoneTable };