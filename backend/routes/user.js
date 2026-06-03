const express = require('express');
const bcrypt = require('bcrypt');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const pool = require('../config/db');
const { authenticateUser } = require('../middleware/auth');
const { profileUpdateValidation } = require('../helpers/validate');

const router = express.Router();

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const dir = path.join(__dirname, '..', 'uploads');
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        cb(null, `user_${req.user.id}_${Date.now()}${ext}`);
    }
});

const fileFilter = (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp/;
    const extOk = allowed.test(path.extname(file.originalname).toLowerCase());
    const mimeOk = allowed.test(file.mimetype);
    if (extOk && mimeOk) {
        cb(null, true);
    } else {
        cb(new Error('Only image files (jpeg, jpg, png, gif, webp) are allowed'), false);
    }
};

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter
});

router.put('/profile', authenticateUser, async (req, res) => {
    try {
        const { errors, data } = profileUpdateValidation(req.body);
        if (errors.length > 0) {
            return res.status(400).json({ message: errors.join('. ') });
        }

        const [existing] = await pool.query(
            'SELECT id FROM users WHERE (email = ? OR username = ?) AND id != ?',
            [data.email, data.username, req.user.id]
        );
        if (existing.length > 0) {
            return res.status(409).json({ message: 'Email or username already taken' });
        }

        await pool.query(
            'UPDATE users SET full_name = ?, email = ?, phone = ? WHERE id = ?',
            [data.full_name, data.email, data.phone, req.user.id]
        );

        await pool.query(
            'INSERT INTO activity_logs (user_id, action, details, ip_address) VALUES (?, ?, ?, ?)',
            [req.user.id, 'UPDATE_PROFILE', 'User updated profile', req.ip]
        );

        const [rows] = await pool.query(
            'SELECT id, full_name, username, email, phone, profile_photo, status, created_at, updated_at FROM users WHERE id = ?',
            [req.user.id]
        );

        res.json({ message: 'Profile updated', user: rows[0] });
    } catch (err) {
        console.error('Update profile error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

router.put('/change-password', authenticateUser, async (req, res) => {
    try {
        const { current_password, new_password, confirm_password } = req.body;

        if (!current_password || !new_password || !confirm_password) {
            return res.status(400).json({ message: 'All password fields are required' });
        }

        if (new_password !== confirm_password) {
            return res.status(400).json({ message: 'New passwords do not match' });
        }

        if (new_password.length < 6) {
            return res.status(400).json({ message: 'New password must be at least 6 characters' });
        }

        const [rows] = await pool.query('SELECT password_hash FROM users WHERE id = ?', [req.user.id]);
        const valid = await bcrypt.compare(current_password, rows[0].password_hash);
        if (!valid) {
            return res.status(400).json({ message: 'Current password is incorrect' });
        }

        const salt = await bcrypt.genSalt(12);
        const password_hash = await bcrypt.hash(new_password, salt);

        await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [password_hash, req.user.id]);

        await pool.query(
            'INSERT INTO activity_logs (user_id, action, details, ip_address) VALUES (?, ?, ?, ?)',
            [req.user.id, 'CHANGE_PASSWORD', 'User changed password', req.ip]
        );

        res.json({ message: 'Password changed successfully' });
    } catch (err) {
        console.error('Change password error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

router.post('/upload-photo', authenticateUser, (req, res) => {
    upload.single('profile_photo')(req, res, async (err) => {
        if (err) {
            return res.status(400).json({ message: err.message });
        }
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        try {
            const photoUrl = `/uploads/${req.file.filename}`;

            const [rows] = await pool.query('SELECT profile_photo FROM users WHERE id = ?', [req.user.id]);
            if (rows[0].profile_photo) {
                const oldPath = path.join(__dirname, '..', rows[0].profile_photo);
                if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
            }

            await pool.query('UPDATE users SET profile_photo = ? WHERE id = ?', [photoUrl, req.user.id]);

            await pool.query(
                'INSERT INTO activity_logs (user_id, action, details, ip_address) VALUES (?, ?, ?, ?)',
                [req.user.id, 'UPLOAD_PHOTO', 'User uploaded profile photo', req.ip]
            );

            res.json({ message: 'Photo uploaded', profile_photo: photoUrl });
        } catch (err) {
            console.error('Upload photo error:', err);
            res.status(500).json({ message: 'Server error' });
        }
    });
});

router.delete('/photo', authenticateUser, async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT profile_photo FROM users WHERE id = ?', [req.user.id]);
        if (rows[0].profile_photo) {
            const oldPath = path.join(__dirname, '..', rows[0].profile_photo);
            if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
        }

        await pool.query('UPDATE users SET profile_photo = NULL WHERE id = ?', [req.user.id]);
        res.json({ message: 'Photo removed' });
    } catch (err) {
        console.error('Delete photo error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
