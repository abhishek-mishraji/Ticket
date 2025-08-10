const pool = require('./root_db');

// Create a new user
async function createUser({ name, email, password_hash, mobile_number }) {
    const result = await pool.query(
        `INSERT INTO users (name, email, password_hash, mobile_number)
         VALUES ($1, $2, $3, $4)
         RETURNING id, name, email, mobile_number, is_verified, is_admin, created_at`,
        [name, email, password_hash, mobile_number]
    );
    return result.rows[0];
}

// Find user by email
async function findUserByEmail(email) {
    const result = await pool.query(
        'SELECT * FROM users WHERE email = $1',
        [email]
    );
    return result.rows[0];
}

// Find user by ID
async function findUserById(id) {
    const result = await pool.query(
        'SELECT id, name, email, mobile_number, is_verified, is_admin, created_at FROM users WHERE id = $1',
        [id]
    );
    return result.rows[0];
}

module.exports = { createUser, findUserByEmail, findUserById };