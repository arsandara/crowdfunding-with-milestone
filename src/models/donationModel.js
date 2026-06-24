// src/models/donationModel.js
import { getConnection } from '../config/database.js';

const createDonationTable = async () => {
  const conn = await getConnection();
  try {
    await conn.query(`
      CREATE TABLE IF NOT EXISTS donations (
        id INT AUTO_INCREMENT PRIMARY KEY,
        campaign_id INT NOT NULL,
        user_id INT NOT NULL,
        amount DECIMAL(15,2) NOT NULL,
        message TEXT,
        status ENUM('pending', 'success', 'failed') DEFAULT 'success',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);
    console.log('✅ Tabel donations berhasil dibuat');
  } catch (error) {
    console.error('Error creating donations table:', error.message);
  } finally {
    conn.release();
  }
};

export { createDonationTable };