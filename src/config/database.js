// src/config/database.js
const mysql = require('mysql2/promise');
require('dotenv').config();

let pool;

const createPool = () => {
  pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'crowdfunding_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  });
  console.log('✅ MySQL Connection Pool Created');
};

const getConnection = async () => {
  if (!pool) createPool();
  return pool.getConnection();
};

module.exports = { getConnection, createPool };