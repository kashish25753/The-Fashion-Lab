const express = require('express');
const router = express.Router();
const db = require('../db');

// POST /api/auth/register - register a new user
router.post('/register', (req, res) => {
    try {
        const { name, email, password, phone = '', address = '' } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
        }

        const cleanEmail = email.trim().toLowerCase();
        const existing = db.queryOne('SELECT id FROM users WHERE LOWER(email) = ?', [cleanEmail]);
        if (existing) {
            return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
        }

        const result = db.execute(`
            INSERT INTO users (name, email, password, role, phone, address)
            VALUES (?, ?, ?, 'customer', ?, ?)
        `, [name.trim(), cleanEmail, password, phone.trim(), address.trim()]);

        const newUser = db.queryOne(
            'SELECT id, name, email, role, phone, address, created_at FROM users WHERE id = ?',
            [result.lastInsertRowid]
        );

        res.status(201).json({
            success: true,
            message: 'Account created successfully! Welcome to The Fashion Lab ♡',
            user: newUser
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// POST /api/auth/login - authenticate user
router.post('/login', (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Email and password are required.' });
        }

        const cleanEmail = email.trim().toLowerCase();
        const user = db.queryOne(
            'SELECT id, name, email, password, role, phone, address, created_at FROM users WHERE LOWER(email) = ?',
            [cleanEmail]
        );

        if (!user || user.password !== password) {
            return res.status(401).json({ success: false, message: 'Invalid email or password.' });
        }

        // Exclude password from response
        const { password: _, ...safeUser } = user;

        res.json({
            success: true,
            message: `Welcome back, ${user.name}! ♡`,
            user: safeUser
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// GET /api/auth/me - profile by ID or email
router.get('/me', (req, res) => {
    try {
        const { userId, email } = req.query;
        let user = null;

        if (userId) {
            user = db.queryOne('SELECT id, name, email, role, phone, address, created_at FROM users WHERE id = ?', [userId]);
        } else if (email) {
            user = db.queryOne('SELECT id, name, email, role, phone, address, created_at FROM users WHERE LOWER(email) = ?', [email.trim().toLowerCase()]);
        }

        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found.' });
        }

        res.json({ success: true, user });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

module.exports = router;
