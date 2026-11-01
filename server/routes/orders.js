const express = require('express');
const router = express.Router();
const db = require('../db');

// POST /api/orders - place an order
router.post('/', (req, res) => {
    try {
        const { customer, items, paymentMethod = 'Cash on Delivery', userId = null, sessionId = null } = req.body;

        if (!customer || !customer.name || !customer.email || !customer.phone || !customer.address || !customer.city || !customer.pincode) {
            return res.status(400).json({ success: false, message: 'Please provide all delivery address and contact fields.' });
        }

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({ success: false, message: 'Your shopping bag is empty.' });
        }

        // Calculate subtotal, delivery, and total
        let subtotal = 0;
        items.forEach(item => {
            const price = Number(item.price) || 0;
            const qty = Number(item.quantity) || 1;
            subtotal += price * qty;
        });

        const deliveryCharge = subtotal >= 2999 ? 0 : 99;
        const totalAmount = subtotal + deliveryCharge;

        const orderNumber = `TFL-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;

        // Insert order
        const orderResult = db.execute(`
            INSERT INTO orders (
                order_number, user_id, customer_name, customer_email, customer_phone,
                address, city, pincode, payment_method, payment_status, status,
                subtotal, delivery_charge, total_amount
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
            orderNumber,
            userId,
            customer.name.trim(),
            customer.email.trim(),
            customer.phone.trim(),
            customer.address.trim(),
            customer.city.trim(),
            customer.pincode.trim(),
            paymentMethod,
            paymentMethod === 'Cash on Delivery' ? 'Pending' : 'Paid',
            'Processing',
            subtotal,
            deliveryCharge,
            totalAmount
        ]);

        const orderId = orderResult.lastInsertRowid;

        // Insert order items
        const insertItem = db.db.prepare(`
            INSERT INTO order_items (
                order_id, product_id, product_name, product_category,
                product_image, size, price, quantity, item_total
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        items.forEach(item => {
            const price = Number(item.price) || 0;
            const qty = Number(item.quantity) || 1;
            insertItem.run(
                orderId,
                item.id || null,
                item.name || 'Fashion Outfit',
                item.category || 'Fashion',
                item.image || 'images/_.casualjpeg.jpeg',
                item.size || 'M',
                price,
                qty,
                price * qty
            );
        });

        // Clear user/session cart if exists
        if (userId) {
            db.execute('DELETE FROM cart_items WHERE user_id = ?', [userId]);
        } else if (sessionId) {
            db.execute('DELETE FROM cart_items WHERE session_id = ?', [sessionId]);
        }

        const savedOrder = db.queryOne('SELECT * FROM orders WHERE id = ?', [orderId]);
        const savedItems = db.queryAll('SELECT * FROM order_items WHERE order_id = ?', [orderId]);

        res.status(201).json({
            success: true,
            message: 'Your order has been placed successfully! ♡',
            order: {
                ...savedOrder,
                items: savedItems
            }
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// GET /api/orders - list user orders or all orders
router.get('/', (req, res) => {
    try {
        const { userId, email } = req.query;
        let query = 'SELECT * FROM orders WHERE 1=1';
        const params = [];

        if (userId) {
            query += ' AND user_id = ?';
            params.push(userId);
        } else if (email) {
            query += ' AND LOWER(customer_email) = ?';
            params.push(email.trim().toLowerCase());
        }

        query += ' ORDER BY id DESC';

        const orders = db.queryAll(query, params);

        // Attach items to each order
        const ordersWithItems = orders.map(order => {
            const items = db.queryAll('SELECT * FROM order_items WHERE order_id = ?', [order.id]);
            return { ...order, items };
        });

        res.json({ success: true, count: ordersWithItems.length, orders: ordersWithItems });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// GET /api/orders/:id - get single order by ID or order_number
router.get('/:id', (req, res) => {
    try {
        const identifier = req.params.id;
        let order = null;

        if (/^\d+$/.test(identifier)) {
            order = db.queryOne('SELECT * FROM orders WHERE id = ?', [Number(identifier)]);
        }
        if (!order) {
            order = db.queryOne('SELECT * FROM orders WHERE order_number = ?', [identifier]);
        }

        if (!order) {
            return res.status(404).json({ success: false, message: 'Order not found' });
        }

        const items = db.queryAll('SELECT * FROM order_items WHERE order_id = ?', [order.id]);

        res.json({ success: true, order: { ...order, items } });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

module.exports = router;
