// src/models/campaignModel.js
import { getConnection } from '../config/database.js';

const createCampaignTable = async () => {
  const conn = await getConnection();
  try {
    await conn.query(`
      CREATE TABLE IF NOT EXISTS campaigns (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        fundraiser_id INT NOT NULL,
        target_amount DECIMAL(15,2) NOT NULL,
        current_amount DECIMAL(15,2) DEFAULT 0.00,
        disbursed_amount DECIMAL(15,2) DEFAULT 0.00,
        start_date DATE,
        end_date DATE NOT NULL,
        category VARCHAR(100),
        status ENUM('draft', 'active', 'funded', 'completed', 'rejected') DEFAULT 'draft',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (fundraiser_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);
    console.log('✅ Tabel campaigns berhasil dibuat / sudah ada');
  } catch (error) {
    console.error('Error creating campaigns table:', error.message);
  } finally {
    conn.release();
  }
};

export { createCampaignTable };