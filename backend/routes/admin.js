const express = require('express');
const bcrypt = require('bcrypt');
const pool = require('../config/db');
const { authenticateAdmin } = require('../middleware/auth');
const { sanitize } = require('../helpers/validate');

const router = express.Router();

router.get('/dashboard', authenticateAdmin, async (req, res) => {
    try {
        const [[{ total_users }]] = await pool.query('SELECT COUNT(*) AS total_users FROM users');
        const [[{ active_users }]] = await pool.query("SELECT COUNT(*) AS active_users FROM users WHERE status = 'active'");
        const [[{ pending_users }]] = await pool.query("SELECT COUNT(*) AS pending_users FROM users WHERE status = 'pending'");
        const [[{ inactive_users }]] = await pool.query("SELECT COUNT(*) AS inactive_users FROM users WHERE status = 'inactive'");
        const [[{ new_registrations }]] = await pool.query(
            'SELECT COUNT(*) AS new_registrations FROM users WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)'
        );
        const [[{ total_logs }]] = await pool.query('SELECT COUNT(*) AS total_logs FROM activity_logs');

        res.json({
            total_users,
            active_users,
            pending_users,
            inactive_users,
            new_registrations,
            total_logs
        });
    } catch (err) {
        console.error('Dashboard error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

router.get('/users', authenticateAdmin, async (req, res) => {
    try {
        const { search, status, page = 1, limit = 10 } = req.query;
        let query = 'SELECT id, full_name, username, email, phone, profile_photo, status, created_at, updated_at FROM users WHERE 1=1';
        const params = [];

        if (search) {
            query += ' AND (full_name LIKE ? OR username LIKE ? OR email LIKE ?)';
            const s = `%${sanitize(search)}%`;
            params.push(s, s, s);
        }
        if (status) {
            query += ' AND status = ?';
            params.push(status);
        }

        query += ' ORDER BY created_at DESC';

        const offset = (page - 1) * limit;
        query += ' LIMIT ? OFFSET ?';
        params.push(parseInt(limit), parseInt(offset));

        const [rows] = await pool.query(query, params);

        let countQuery = 'SELECT COUNT(*) AS total FROM users WHERE 1=1';
        const countParams = [];
        if (search) {
            countQuery += ' AND (full_name LIKE ? OR username LIKE ? OR email LIKE ?)';
            const s = `%${sanitize(search)}%`;
            countParams.push(s, s, s);
        }
        if (status) {
            countQuery += ' AND status = ?';
            countParams.push(status);
        }
        const [[{ total }]] = await pool.query(countQuery, countParams);

        res.json({
            users: rows,
            total,
            page: parseInt(page),
            totalPages: Math.ceil(total / limit)
        });
    } catch (err) {
        console.error('Get users error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

router.get('/users/:id', authenticateAdmin, async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT id, full_name, username, email, phone, profile_photo, status, created_at, updated_at FROM users WHERE id = ?',
            [req.params.id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        const [logs] = await pool.query(
            'SELECT action, details, ip_address, created_at FROM activity_logs WHERE user_id = ? ORDER BY created_at DESC LIMIT 20',
            [req.params.id]
        );

        res.json({ user: rows[0], logs });
    } catch (err) {
        console.error('Get user details error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

router.put('/users/:id', authenticateAdmin, async (req, res) => {
    try {
        const { full_name, email, phone, status } = req.body;

        if (!full_name || !email) {
            return res.status(400).json({ message: 'Full name and email are required' });
        }

        const sanitizedName = sanitize(full_name);
        const sanitizedEmail = sanitize(email);
        const sanitizedPhone = sanitize(phone || '');

        const [existing] = await pool.query(
            'SELECT id FROM users WHERE email = ? AND id != ?',
            [sanitizedEmail, req.params.id]
        );
        if (existing.length > 0) {
            return res.status(409).json({ message: 'Email already taken by another user' });
        }

        await pool.query(
            'UPDATE users SET full_name = ?, email = ?, phone = ?, status = ? WHERE id = ?',
            [sanitizedName, sanitizedEmail, sanitizedPhone, status || 'active', req.params.id]
        );

        await pool.query(
            'INSERT INTO activity_logs (admin_id, user_id, action, details, ip_address) VALUES (?, ?, ?, ?, ?)',
            [req.admin.id, req.params.id, 'ADMIN_UPDATE_USER', 'Admin updated user details', req.ip]
        );

        res.json({ message: 'User updated successfully' });
    } catch (err) {
        console.error('Update user error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

router.put('/users/:id/status', authenticateAdmin, async (req, res) => {
    try {
        const { status } = req.body;
        if (!['active', 'inactive', 'pending'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }

        await pool.query('UPDATE users SET status = ? WHERE id = ?', [status, req.params.id]);

        await pool.query(
            'INSERT INTO activity_logs (admin_id, user_id, action, details, ip_address) VALUES (?, ?, ?, ?, ?)',
            [req.admin.id, req.params.id, `ADMIN_${status.toUpperCase()}`, `Admin set user status to ${status}`, req.ip]
        );

        res.json({ message: `User status changed to ${status}` });
    } catch (err) {
        console.error('Update status error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

router.delete('/users/:id', authenticateAdmin, async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT profile_photo FROM users WHERE id = ?', [req.params.id]);
        if (rows.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        await pool.query('DELETE FROM activity_logs WHERE user_id = ?', [req.params.id]);
        await pool.query('DELETE FROM users WHERE id = ?', [req.params.id]);

        res.json({ message: 'User deleted successfully' });
    } catch (err) {
        console.error('Delete user error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

router.get('/approvals', authenticateAdmin, async (req, res) => {
    try {
        const [rows] = await pool.query(
            "SELECT id, full_name, username, email, phone, created_at FROM users WHERE status = 'pending' ORDER BY created_at ASC"
        );
        res.json({ users: rows });
    } catch (err) {
        console.error('Get approvals error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

router.put('/approve/:id', authenticateAdmin, async (req, res) => {
    try {
        await pool.query("UPDATE users SET status = 'active' WHERE id = ?", [req.params.id]);

        await pool.query(
            'INSERT INTO activity_logs (admin_id, user_id, action, details, ip_address) VALUES (?, ?, ?, ?, ?)',
            [req.admin.id, req.params.id, 'APPROVE_USER', 'Admin approved user registration', req.ip]
        );

        res.json({ message: 'User approved successfully' });
    } catch (err) {
        console.error('Approve user error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

router.put('/reject/:id', authenticateAdmin, async (req, res) => {
    try {
        await pool.query("UPDATE users SET status = 'inactive' WHERE id = ?", [req.params.id]);

        await pool.query(
            'INSERT INTO activity_logs (admin_id, user_id, action, details, ip_address) VALUES (?, ?, ?, ?, ?)',
            [req.admin.id, req.params.id, 'REJECT_USER', 'Admin rejected user registration', req.ip]
        );

        res.json({ message: 'User rejected' });
    } catch (err) {
        console.error('Reject user error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

router.get('/logs', authenticateAdmin, async (req, res) => {
    try {
        const { page = 1, limit = 20 } = req.query;
        const offset = (page - 1) * limit;

        const [rows] = await pool.query(
            `SELECT al.id, al.action, al.details, al.ip_address, al.created_at,
                    u.full_name AS user_name, a.username AS admin_name
             FROM activity_logs al
             LEFT JOIN users u ON al.user_id = u.id
             LEFT JOIN admins a ON al.admin_id = a.id
             ORDER BY al.created_at DESC
             LIMIT ? OFFSET ?`,
            [parseInt(limit), parseInt(offset)]
        );

        const [[{ total }]] = await pool.query('SELECT COUNT(*) AS total FROM activity_logs');

        res.json({
            logs: rows,
            total,
            page: parseInt(page),
            totalPages: Math.ceil(total / limit)
        });
    } catch (err) {
        console.error('Get logs error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
