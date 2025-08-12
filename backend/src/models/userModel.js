const pool = require('../db');

const findByUsernameOrEmail = async (identifier) => {
  const [rows] = await pool.query(
    'SELECT * FROM users WHERE username = ? OR email = ?',
    [identifier, identifier]
  );
  return rows[0];
};

const findByUsernameOrEmailAny = async (username, email) => {
  const [rows] = await pool.query(
    'SELECT * FROM users WHERE username = ? OR email = ?',
    [username, email]
  );
  return rows[0];
};

const createUser = async (username, email, hashedPassword, role = 'user') => {
  const now = new Date();
  await pool.query(
    'INSERT INTO users (username, email, password, role, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?)',
    [username, email, hashedPassword, role, now, now]
  );
};

module.exports = {
  findByUsernameOrEmail,
  findByUsernameOrEmailAny,
  createUser,
}; 