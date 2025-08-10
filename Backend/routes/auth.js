const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { createUser, findUserByEmail, findUserById } = require('../models/user');
const router = express.Router();
const redisClient = require('../models/redisClient');
const nodemailer = require('nodemailer'); // For sending emails
const transporter = require('../utils/mailer');
const pool = require('../models/root_db');
const verifyUser = require('../middleware/verifyUser');



router.get('/health', (req, res) => {
    res.json({ status: 'ok', message: 'Backend is live' });
});

router.post('/signup', async (req, res) => {
    const { name, email, password, mobile_number } = req.body;
    if (!name || !email || !password) {
        return res.status(400).json({ message: 'Name, email, and password are required.' });
    }
    const existingUser = await findUserByEmail(email);
    if (existingUser) {
        return res.status(400).json({ message: 'User already exists.' });
    }
    const password_hash = await bcrypt.hash(password, 10);
    const user = await createUser({ name, email, password_hash, mobile_number });
    res.status(201).json({ message: 'User created', user });
});

router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required.' });
    }
    const user = await findUserByEmail(email);
    if (!user) {
        return res.status(400).json({ message: 'Invalid credentials.' });
    }
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
        return res.status(400).json({ message: 'Invalid credentials.' });
    }

    // Create token without expiration
    const token = jwt.sign(
        { id: user.id, email: user.email, is_admin: user.is_admin },
        process.env.JWT_SECRET,
        // { expiresIn: '1h' }  // Set expiration to 1 hour
    );

    // Store token in Redis (no expiration)
    await redisClient.set(`auth_token:${user.id}`, token);

    res.json({
        message: 'Login successful',
        token,
        user: {
            id: user.id,
            email: user.email,
            is_admin: user.is_admin
        }
    });
});

// Add logout route
router.post('/logout', async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
        return res.status(401).json({ message: 'No token provided' });
    }

    try {
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Remove token from Redis
        await redisClient.del(`auth_token:${decoded.id}`);

        res.json({ message: 'Logged out successfully' });
    } catch (err) {
        res.status(401).json({ message: 'Invalid token' });
    }
});

router.post('/send-otp', async (req, res) => {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Email is required.' });

    const key = `otp:${email}`;
    const exists = await redisClient.get(key);
    if (exists) {
        return res.status(429).json({ message: 'Please wait before requesting another OTP.' });
    }

    // Generate a 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Store OTP in Redis for 5 minutes
    await redisClient.set(key, otp, { EX: 300 });

    // Also set a cooldown key to prevent spam (optional, e.g., 60 seconds)
    await redisClient.set(`otp_cooldown:${email}`, '1', { EX: 60 });

    // Send OTP via email (setup nodemailer transporter first)
    // await transporter.sendMail({ ... });
    await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: email,
        subject: 'Your OTP Code',
        text: `Your OTP code is: ${otp}`
    });

    res.json({ message: 'OTP sent to your email.' });
});
router.post('/verify-otp', async (req, res) => {
    const { email, otp } = req.body;
    if (!email || !otp) return res.status(400).json({ message: 'Email and OTP are required.' });

    const key = `otp:${email}`;
    const storedOtp = await redisClient.get(key);

    if (storedOtp === otp) {
        // Mark user as verified in your DB
        const pool = require('../models/root_db');
        try {
            await pool.query('UPDATE users SET is_verified = TRUE WHERE email = $1', [email]);
            await redisClient.del(key); // Remove OTP after successful verification
            return res.json({ message: 'Email verified successfully.' });
        } catch (err) {
            return res.status(500).json({ message: 'Failed to update verification status.', error: err.message });
        }
    } else {
        return res.status(400).json({ message: 'Invalid or expired OTP.' });
    }
});

// Get user by ID
router.get('/user/:id', verifyUser, async (req, res) => {
    try {
        const userId = req.params.id;

        // Only allow users to fetch their own details or admins to fetch any user's details
        // if (req.user.id !== parseInt(userId)) {
        //     return res.status(403).json({ error: 'Forbidden: You can only access your own user details' });
        // }

        const user = await findUserById(userId);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json({ user });
    } catch (error) {
        console.error('Error fetching user:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

module.exports = router;