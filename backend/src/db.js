const mysql = require('mysql2/promise');
require('dotenv').config();
const isTestEnvironment = process.env.NODE_ENV === 'test';

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'mysql',
  database: process.env.DB_NAME || 'cyber_career_guide',
});

module.exports = pool; 