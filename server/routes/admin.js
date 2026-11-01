const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/admin/stats - live overview statistics
router.get('/stats', (req, res) => {
    try {
        const totalProducts = db.queryOne('SELECT COUNT(*) as count FROM products').count;
        const totalOrders = db.queryOne('SELECT COUNT(*) as count FROM orders').count;
        const totalCustomers = db.queryOne("SELECT COUNT(*) as count FROM users WHERE role = 'customer'").count;
        const revenueResult = db.queryOne('SELECT COALESCE(SUM(total_amount), 0) as total FROM orders');
        const totalRevenue = revenueResult ? Number(revenueResult.total) : 0;

        // Status breakdown
        const ordersByStatus = db.queryAll(`
            SELECT status, COUNT(*) as count 
            FROM orders 
            GROUP BY status
        `);

        // Recent 5 orders with item summary
        const recentOrders = db.queryAll(`
            SELECT 
                o.id,
                o.order_number,
                o.customer_name,
                o.customer_email,
                o.total_amount,
                o.status,
                o.payment_method,
                o.created_at,
                (SELECT COUNT(*) FROM order_items WHERE order_id = o.id) as item_count
            FROM orders o
            ORDER BY o.id DESC
            LIMIT 5
        `);

        // Category breakdown
        const categories = db.queryAll(`
            SELECT category, COUNT(*) as count 
            FROM products 
            GROUP BY category 
            ORDER BY count DESC
        `);

        res.json({
            success: true,
            stats: {
                totalProducts,
                totalOrders,
                totalCustomers,
                totalRevenue,
                ordersByStatus,
                recentOrders,
                categories
            }
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// GET /api/admin/orders - full list of orders
router.get('/orders', (req, res) => {
    try {
        const { status, search } = req.query;
        let query = 'SELECT * FROM orders WHERE 1=1';
        const params = [];

        if (status && status !== 'All') {
            query += ' AND status = ?';
            params.push(status);
        }

        if (search) {
            query += ' AND (order_number LIKE ? OR customer_name LIKE ? OR customer_email LIKE ?)';
            const term = `%${search}%`;
            params.push(term, term, term);
        }

        query += ' ORDER BY id DESC';

        const orders = db.queryAll(query, params);
        const detailedOrders = orders.map(order => {
            const items = db.queryAll('SELECT * FROM order_items WHERE order_id = ?', [order.id]);
            return { ...order, items };
        });

        res.json({ success: true, count: detailedOrders.length, orders: detailedOrders });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// PATCH /api/admin/orders/:id/status - update order status
router.patch('/orders/:id/status', (req, res) => {
    try {
        const { status } = req.body;
        const validStatuses = ['Placed', 'Processing', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];

        if (!status || !validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
            });
        }

        const existing = db.queryOne('SELECT id FROM orders WHERE id = ?', [req.params.id]);
        if (!existing) {
            return res.status(404).json({ success: false, message: 'Order not found' });
        }

        db.execute('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);

        const updated = db.queryOne('SELECT * FROM orders WHERE id = ?', [req.params.id]);
        res.json({ success: true, message: `Order status updated to "${status}"`, order: updated });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// GET /api/admin/customers - customers with order history metrics
router.get('/customers', (req, res) => {
    try {
        const customers = db.queryAll(`
            SELECT 
                u.id,
                u.name,
                u.email,
                u.phone,
                u.address,
                u.role,
                u.created_at,
                COUNT(o.id) as total_orders,
                COALESCE(SUM(o.total_amount), 0) as total_spent
            FROM users u
            LEFT JOIN orders o ON o.user_id = u.id OR LOWER(o.customer_email) = LOWER(u.email)
            WHERE u.role = 'customer'
            GROUP BY u.id
            ORDER BY u.id DESC
        `);

        res.json({ success: true, count: customers.length, customers });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// GET /api/admin/database-info - diagnostics & health
router.get('/database-info', (req, res) => {
    try {
        const tables = ['users', 'categories', 'products', 'orders', 'order_items', 'cart_items', 'wishlist_items'];
        const summary = {};

        tables.forEach(table => {
            const row = db.queryOne(`SELECT COUNT(*) as count FROM ${table}`);
            summary[table] = row ? row.count : 0;
        });

        res.json({
            success: true,
            database: 'SQLite (Node 24 DatabaseSync)',
            status: 'Healthy & Connected',
            tableCounts: summary,
            serverTime: new Date().toISOString()
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

module.exports = router;
