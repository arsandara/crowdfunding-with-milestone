// src/models/userModel.js
const { getConnection } = require('../config/database');
const bcrypt = require('bcryptjs');

const createUserTable = async () => {
  const conn = await getConnection();
  try {
    await conn.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role ENUM('fundraiser', 'donatur', 'verifikator', 'admin') DEFAULT 'donatur',
        isActive BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Tabel users sudah diupdate dengan 4 role');
  } catch (error) {
    console.error('Error updating users table:', error.message);
  } finally {
    conn.release();
  }
};

const findUserByEmail = async (email) => {
  const conn = await getConnection();
  try {
    const [rows] = await conn.query('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0];
  } finally {
    conn.release();
  }
};

const createUser = async (name, email, password, role = 'user') => {
  const conn = await getConnection();
  try {
    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const [result] = await conn.query(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [name, email, hashedPassword, role]
    );

    console.log(`✅ User baru dibuat: ${email}`);
    return result.insertId;
  } catch (error) {
    console.error('Error creating user:', error.message);
    throw error;
  } finally {
    conn.release();
  }
};

const getUserById = async (id) => {
  const conn = await getConnection();
  try {
    const [rows] = await conn.query(
      'SELECT id, name, email, role, isActive FROM users WHERE id = ?', 
      [id]
    );
    return rows[0];
  } finally {
    conn.release();
  }
};

module.exports = {
  createUserTable,
  findUserByEmail,
  createUser,
  getUserById
};