const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const pool = require('../config/db');
const { registerValidation, sanitize } = require('../helpers/validate');
const { authenticateUser } = require('../middleware/auth');

const router = express.Router();

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: { message: 'Too many login attempts. Try again after 15 minutes.' }
});

router.post('/register', async (req, res) => {
    try {
        const { errors, data } = registerValidation(req.body);
        if (errors.length > 0) {
            return res.status(400).json({ message: errors.join('. ') });
        }

        const [existing] = await pool.query(
            'SELECT id FROM users WHERE email = ? OR username = ?',
            [data.email, data.username]
        );
        if (existing.length > 0) {
            return res.status(409).json({ message: 'Email or username already exists' });
        }

        const salt = await bcrypt.genSalt(12);
        const password_hash = await bcrypt.hash(data.password, salt);

        const [result] = await pool.query(
            'INSERT INTO users (full_name, username, email, phone, password_hash, status) VALUES (?, ?, ?, ?, ?, ?)',
            [data.full_name, data.username, data.email, data.phone, password_hash, 'pending']
        );

        await pool.query(
            'INSERT INTO activity_logs (user_id, action, details, ip_address) VALUES (?, ?, ?, ?)',
            [result.insertId, 'REGISTER', 'User registered', req.ip]
        );

        const token = jwt.sign(
            { id: result.insertId, username: data.username, email: data.email },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN }
        );

        res.status(201).json({
            message: 'Registration successful',
            token,
            user: { id: result.insertId, full_name: data.full_name, username: data.username, email: data.email, phone: data.phone, status: 'pending' }
        });
    } catch (err) {
        console.error('Register error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

router.post('/login', loginLimiter, async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        }

        const sanitizedEmail = sanitize(email);
        const [rows] = await pool.query(
            'SELECT * FROM users WHERE email = ?',
            [sanitizedEmail]
        );

        if (rows.length === 0) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const user = rows[0];
        const valid = await bcrypt.compare(password, user.password_hash);
        if (!valid) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        if (user.status === 'inactive') {
            return res.status(403).json({ message: 'Account is deactivated. Contact admin.' });
        }

        await pool.query(
            'INSERT INTO activity_logs (user_id, action, details, ip_address) VALUES (?, ?, ?, ?)',
            [user.id, 'LOGIN', 'User logged in', req.ip]
        );

        const token = jwt.sign(
            { id: user.id, username: user.username, email: user.email },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN }
        );

        res.json({
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                full_name: user.full_name,
                username: user.username,
                email: user.email,
                phone: user.phone,
                profile_photo: user.profile_photo,
                status: user.status
            }
        });
    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

router.post('/admin/login', loginLimiter, async (req, res) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) {
            return res.status(400).json({ message: 'Username and password are required' });
        }

        const sanitizedUsername = sanitize(username);
        const [rows] = await pool.query(
            'SELECT * FROM admins WHERE username = ?',
            [sanitizedUsername]
        );

        if (rows.length === 0) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const admin = rows[0];
        const valid = await bcrypt.compare(password, admin.password_hash);
        if (!valid) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const token = jwt.sign(
            { id: admin.id, username: admin.username, isAdmin: true },
            process.env.JWT_SECRET,
            { expiresIn: process.env.ADMIN_JWT_EXPIRES_IN }
        );

        res.json({
            message: 'Admin login successful',
            token,
            admin: { id: admin.id, username: admin.username }
        });
    } catch (err) {
        console.error('Admin login error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

router.post('/forgot-password', async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) {
            return res.status(400).json({ message: 'Email is required' });
        }

        const sanitizedEmail = sanitize(email);
        const [rows] = await pool.query('SELECT id, full_name FROM users WHERE email = ?', [sanitizedEmail]);

        if (rows.length === 0) {
            return res.status(200).json({ message: 'If the email exists, a password reset link has been sent.' });
        }

        const resetToken = jwt.sign(
            { id: rows[0].id, purpose: 'password_reset' },
            process.env.JWT_SECRET,
            { expiresIn: '15m' }
        );

        await pool.query(
            'INSERT INTO activity_logs (user_id, action, details, ip_address) VALUES (?, ?, ?, ?)',
            [rows[0].id, 'FORGOT_PASSWORD', 'Password reset requested', req.ip]
        );

        res.json({
            message: 'If the email exists, a password reset link has been sent.',
            resetToken
        });
    } catch (err) {
        console.error('Forgot password error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

router.post('/reset-password', async (req, res) => {
    try {
        const { token, password, confirm_password } = req.body;
        if (!token || !password || !confirm_password) {
            return res.status(400).json({ message: 'Token, password, and confirm password are required' });
        }

        if (password !== confirm_password) {
            return res.status(400).json({ message: 'Passwords do not match' });
        }

        if (password.length < 6) {
            return res.status(400).json({ message: 'Password must be at least 6 characters' });
        }

        let decoded;
        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET);
        } catch (e) {
            return res.status(400).json({ message: 'Invalid or expired reset token' });
        }

        const salt = await bcrypt.genSalt(12);
        const password_hash = await bcrypt.hash(password, salt);

        await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [password_hash, decoded.id]);

        await pool.query(
            'INSERT INTO activity_logs (user_id, action, details, ip_address) VALUES (?, ?, ?, ?)',
            [decoded.id, 'RESET_PASSWORD', 'Password reset completed', req.ip]
        );

        res.json({ message: 'Password reset successful. You can now login.' });
    } catch (err) {
        console.error('Reset password error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

router.get('/me', authenticateUser, async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT id, full_name, username, email, phone, profile_photo, status, created_at, updated_at FROM users WHERE id = ?',
            [req.user.id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json({ user: rows[0] });
    } catch (err) {
        console.error('Get user error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
