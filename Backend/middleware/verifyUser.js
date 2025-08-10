const jwt = require('jsonwebtoken');
const pool = require('../models/root_db');
const redisClient = require('../models/redisClient');

async function verifyUser(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ message: 'No token provided.' });

    const token = authHeader.split(' ')[1];
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Check if token is still valid in Redis
        const storedToken = await redisClient.get(`auth_token:${decoded.id}`);
        if (!storedToken || storedToken !== token) {
            return res.status(401).json({ message: 'Token has been invalidated. Please login again.' });
        }

        // Check if user is verified
        const result = await pool.query('SELECT is_verified FROM users WHERE id = $1', [decoded.id]);
        if (!result.rows[0] || !result.rows[0].is_verified) {
            return res.status(403).json({ message: 'User is not verified.' });
        }

        req.user = decoded;
        next();
    } catch (err) {
        return res.status(401).json({ message: 'Invalid token.' });
    }
}

module.exports = verifyUser;