const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/categories - list all categories with product counts
router.get('/categories', (req, res) => {
    try {
        const categories = db.queryAll(`
            SELECT 
                c.id, 
                c.name, 
                c.slug, 
                c.icon, 
                c.description, 
                COUNT(p.id) as product_count
            FROM categories c
            LEFT JOIN products p ON p.category = c.name
            GROUP BY c.id
            ORDER BY c.display_order ASC, c.name ASC
        `);
        res.json({ success: true, categories });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// GET /api/products - list products with search, category filter, pagination
router.get('/products', (req, res) => {
    try {
        const { category, search, limit = 100, offset = 0, sort = 'default' } = req.query;
        let query = 'SELECT * FROM products WHERE 1=1';
        const params = [];

        if (category && category !== 'All') {
            query += ' AND LOWER(category) = LOWER(?)';
            params.push(category);
        }

        if (search) {
            query += ' AND (LOWER(name) LIKE ? OR LOWER(category) LIKE ?)';
            const term = `%${search.toLowerCase()}%`;
            params.push(term, term);
        }

        if (sort === 'price-low') {
            query += ' ORDER BY price ASC';
        } else if (sort === 'price-high') {
            query += ' ORDER BY price DESC';
        } else if (sort === 'newest') {
            query += ' ORDER BY id DESC';
        } else {
            query += ' ORDER BY id ASC';
        }

        query += ' LIMIT ? OFFSET ?';
        params.push(Number(limit), Number(offset));

        const products = db.queryAll(query, params);

        // Get total count matching criteria
        let countQuery = 'SELECT COUNT(*) as count FROM products WHERE 1=1';
        const countParams = [];
        if (category && category !== 'All') {
            countQuery += ' AND LOWER(category) = LOWER(?)';
            countParams.push(category);
        }
        if (search) {
            countQuery += ' AND (LOWER(name) LIKE ? OR LOWER(category) LIKE ?)';
            const term = `%${search.toLowerCase()}%`;
            countParams.push(term, term);
        }
        const total = db.queryOne(countQuery, countParams).count;

        res.json({
            success: true,
            total,
            count: products.length,
            products
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// GET /api/products/:id - single product with related items
router.get('/products/:id', (req, res) => {
    try {
        const product = db.queryOne('SELECT * FROM products WHERE id = ?', [req.params.id]);
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        // Fetch related products in the same category
        const related = db.queryAll(
            'SELECT * FROM products WHERE category = ? AND id != ? LIMIT 4',
            [product.category, product.id]
        );

        res.json({ success: true, product, related });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// POST /api/products - add product (admin)
router.post('/products', (req, res) => {
    try {
        const { name, category, price, image, description = '', status = 'Available' } = req.body;
        if (!name || !category || price === undefined || !image) {
            return res.status(400).json({ success: false, message: 'Missing required product fields' });
        }

        const result = db.execute(`
            INSERT INTO products (name, category, price, image, description, status)
            VALUES (?, ?, ?, ?, ?, ?)
        `, [name.trim(), category.trim(), Number(price), image.trim(), description.trim(), status]);

        const newProduct = db.queryOne('SELECT * FROM products WHERE id = ?', [result.lastInsertRowid]);
        res.status(201).json({ success: true, product: newProduct });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// PUT /api/products/:id - update product
router.put('/products/:id', (req, res) => {
    try {
        const { name, category, price, image, description, status } = req.body;
        const existing = db.queryOne('SELECT * FROM products WHERE id = ?', [req.params.id]);
        if (!existing) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        db.execute(`
            UPDATE products 
            SET name = COALESCE(?, name),
                category = COALESCE(?, category),
                price = COALESCE(?, price),
                image = COALESCE(?, image),
                description = COALESCE(?, description),
                status = COALESCE(?, status)
            WHERE id = ?
        `, [
            name !== undefined ? name.trim() : null,
            category !== undefined ? category.trim() : null,
            price !== undefined ? Number(price) : null,
            image !== undefined ? image.trim() : null,
            description !== undefined ? description.trim() : null,
            status !== undefined ? status.trim() : null,
            req.params.id
        ]);

        const updated = db.queryOne('SELECT * FROM products WHERE id = ?', [req.params.id]);
        res.json({ success: true, product: updated });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// DELETE /api/products/:id - delete product
router.delete('/products/:id', (req, res) => {
    try {
        const existing = db.queryOne('SELECT * FROM products WHERE id = ?', [req.params.id]);
        if (!existing) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        db.execute('DELETE FROM products WHERE id = ?', [req.params.id]);
        res.json({ success: true, message: `Product "${existing.name}" deleted successfully` });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

module.exports = router;
