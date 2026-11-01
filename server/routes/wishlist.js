const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/wishlist - get wishlist items
router.get('/', (req, res) => {
    try {
        const { sessionId, userId } = req.query;
        if (!sessionId && !userId) {
            return res.json({ success: true, count: 0, items: [] });
        }

        let query = `
            SELECT 
                w.id as wishlist_item_id,
                w.created_at as added_at,
                p.id,
                p.name,
                p.category,
                p.price,
                p.image,
                p.status
            FROM wishlist_items w
            JOIN products p ON w.product_id = p.id
            WHERE 1=1
        `;
        const params = [];

        if (userId) {
            query += ' AND w.user_id = ?';
            params.push(userId);
        } else {
            query += ' AND w.session_id = ?';
            params.push(sessionId);
        }

        query += ' ORDER BY w.id DESC';

        const items = db.queryAll(query, params);
        res.json({ success: true, count: items.length, items });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// POST /api/wishlist/toggle - toggle product in wishlist
router.post('/toggle', (req, res) => {
    try {
        const { sessionId = 'default-session', userId = null, productId } = req.body;
        if (!productId) {
            return res.status(400).json({ success: false, message: 'Product ID is required.' });
        }

        // Check if already in wishlist
        let existing;
        if (userId) {
            existing = db.queryOne('SELECT id FROM wishlist_items WHERE user_id = ? AND product_id = ?', [userId, productId]);
        } else {
            existing = db.queryOne('SELECT id FROM wishlist_items WHERE session_id = ? AND product_id = ?', [sessionId, productId]);
        }

        if (existing) {
            db.execute('DELETE FROM wishlist_items WHERE id = ?', [existing.id]);
            return res.json({ success: true, wishlisted: false, message: 'Removed from wishlist' });
        } else {
            db.execute('INSERT INTO wishlist_items (session_id, user_id, product_id) VALUES (?, ?, ?)', [sessionId, userId, productId]);
            return res.json({ success: true, wishlisted: true, message: 'Added to wishlist! ♡' });
        }
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// DELETE /api/wishlist/:productId - remove item by productId
router.delete('/:productId', (req, res) => {
    try {
        const { sessionId, userId } = req.query;
        if (userId) {
            db.execute('DELETE FROM wishlist_items WHERE user_id = ? AND product_id = ?', [userId, req.params.productId]);
        } else if (sessionId) {
            db.execute('DELETE FROM wishlist_items WHERE session_id = ? AND product_id = ?', [sessionId, req.params.productId]);
        }
        res.json({ success: true, message: 'Item removed from wishlist' });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

module.exports = router;
