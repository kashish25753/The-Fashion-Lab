const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/cart - get cart items for session / user
router.get('/', (req, res) => {
    try {
        const { sessionId, userId } = req.query;
        if (!sessionId && !userId) {
            return res.json({ success: true, items: [], subtotal: 0, count: 0, delivery: 0, total: 0 });
        }

        let query = `
            SELECT 
                c.id as cart_item_id,
                c.session_id,
                c.user_id,
                c.size,
                c.quantity,
                c.created_at,
                p.id,
                p.name,
                p.category,
                p.price,
                p.image,
                p.status
            FROM cart_items c
            JOIN products p ON c.product_id = p.id
            WHERE 1=1
        `;
        const params = [];

        if (userId) {
            query += ' AND c.user_id = ?';
            params.push(userId);
        } else {
            query += ' AND c.session_id = ?';
            params.push(sessionId);
        }

        query += ' ORDER BY c.id DESC';

        const items = db.queryAll(query, params);

        let subtotal = 0;
        let count = 0;
        items.forEach(item => {
            const qty = Number(item.quantity) || 1;
            const price = Number(item.price) || 0;
            subtotal += price * qty;
            count += qty;
        });

        const delivery = subtotal >= 2999 || count === 0 ? 0 : 99;
        const total = subtotal + delivery;

        res.json({
            success: true,
            items,
            count,
            subtotal,
            delivery,
            total
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// POST /api/cart - add or update item in cart
router.post('/', (req, res) => {
    try {
        const { sessionId = 'default-session', userId = null, productId, size, quantity = 1 } = req.body;

        if (!productId || !size) {
            return res.status(400).json({ success: false, message: 'Product ID and Size are required.' });
        }

        // Check if item with same product and size already exists in cart
        let existing;
        if (userId) {
            existing = db.queryOne(
                'SELECT * FROM cart_items WHERE user_id = ? AND product_id = ? AND size = ?',
                [userId, productId, size]
            );
        } else {
            existing = db.queryOne(
                'SELECT * FROM cart_items WHERE session_id = ? AND product_id = ? AND size = ?',
                [sessionId, productId, size]
            );
        }

        if (existing) {
            const newQty = existing.quantity + Number(quantity);
            db.execute('UPDATE cart_items SET quantity = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [newQty, existing.id]);
        } else {
            db.execute(`
                INSERT INTO cart_items (session_id, user_id, product_id, size, quantity)
                VALUES (?, ?, ?, ?, ?)
            `, [sessionId, userId, productId, size, Number(quantity)]);
        }

        res.json({ success: true, message: 'Added to cart successfully ♡' });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// PUT /api/cart/:id - update item quantity
router.put('/:id', (req, res) => {
    try {
        const { quantity } = req.body;
        const qty = Number(quantity);

        if (qty <= 0) {
            db.execute('DELETE FROM cart_items WHERE id = ?', [req.params.id]);
        } else {
            db.execute('UPDATE cart_items SET quantity = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [qty, req.params.id]);
        }

        res.json({ success: true, message: 'Cart updated' });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// DELETE /api/cart/:id - remove item from cart
router.delete('/:id', (req, res) => {
    try {
        db.execute('DELETE FROM cart_items WHERE id = ?', [req.params.id]);
        res.json({ success: true, message: 'Item removed from cart' });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// DELETE /api/cart - clear cart
router.delete('/', (req, res) => {
    try {
        const { sessionId, userId } = req.query;
        if (userId) {
            db.execute('DELETE FROM cart_items WHERE user_id = ?', [userId]);
        } else if (sessionId) {
            db.execute('DELETE FROM cart_items WHERE session_id = ?', [sessionId]);
        }
        res.json({ success: true, message: 'Cart cleared' });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

module.exports = router;
