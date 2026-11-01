const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const db = require('./db');
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const cartRoutes = require('./routes/cart');
const wishlistRoutes = require('./routes/wishlist');
const orderRoutes = require('./routes/orders');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS & Body Parsing (with 10mb limit for product images)
app.use(cors());
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// Static files (frontend HTML, CSS, JS, Images)
const publicDir = path.join(__dirname, '..');
app.use(express.static(publicDir));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api', productRoutes); // provides /api/products and /api/categories
app.use('/api/cart', cartRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
    try {
        const prodCount = db.queryOne('SELECT COUNT(*) as count FROM products').count;
        const userCount = db.queryOne('SELECT COUNT(*) as count FROM users').count;
        const orderCount = db.queryOne('SELECT COUNT(*) as count FROM orders').count;
        res.json({
            status: 'online',
            service: 'The Fashion Lab Core API & SQLite Engine',
            database: 'SQLite 3 (Node 24 native)',
            counts: {
                products: prodCount,
                users: userCount,
                orders: orderCount
            },
            timestamp: new Date().toISOString()
        });
    } catch (err) {
        res.status(500).json({ status: 'error', message: err.message });
    }
});

// Interactive API Explorer & Live Architecture Dashboard
app.get('/api', (req, res) => {
    try {
        const prodCount = db.queryOne('SELECT COUNT(*) as count FROM products').count;
        const userCount = db.queryOne('SELECT COUNT(*) as count FROM users').count;
        const orderCount = db.queryOne('SELECT COUNT(*) as count FROM orders').count;
        const revResult = db.queryOne('SELECT COALESCE(SUM(total_amount), 0) as total FROM orders');
        const revenue = revResult ? Number(revResult.total) : 0;

        res.send(`
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>The Fashion Lab — Backend & Database Architecture</title>
    <link rel="icon" type="image/png" href="/images/logo.png">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
    <style>
        :root {
            --primary: #963d63;
            --primary-dark: #742c4c;
            --primary-light: #fceef3;
            --text-main: #2b1b22;
            --text-muted: #765b66;
            --border: #f0d8e2;
            --card-bg: #ffffff;
            --page-bg: #fdf8fa;
            --badge-green: #2e7d32;
            --badge-green-bg: #e8f5e9;
        }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
            font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
            background: var(--page-bg);
            color: var(--text-main);
            line-height: 1.6;
            padding: 30px 20px 80px;
        }
        .container {
            max-width: 1100px;
            margin: 0 auto;
        }
        header {
            text-align: center;
            margin-bottom: 40px;
            padding-bottom: 25px;
            border-bottom: 1px solid var(--border);
        }
        .tagline {
            font-size: 11px;
            letter-spacing: 3px;
            text-transform: uppercase;
            color: var(--primary);
            font-weight: 700;
            margin-bottom: 8px;
        }
        h1 {
            font-family: 'Cormorant Garamond', serif;
            font-size: 42px;
            color: var(--primary-dark);
            margin-bottom: 10px;
        }
        .subtitle {
            color: var(--text-muted);
            font-size: 15px;
            max-width: 650px;
            margin: 0 auto 20px;
        }
        .badges {
            display: flex;
            gap: 10px;
            justify-content: center;
            flex-wrap: wrap;
        }
        .badge {
            background: var(--badge-green-bg);
            color: var(--badge-green);
            padding: 6px 14px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 600;
            display: inline-flex;
            align-items: center;
            gap: 6px;
        }
        .badge-dot {
            width: 8px;
            height: 8px;
            border-radius: 50%;
            background: var(--badge-green);
            animation: pulse 2s infinite;
        }
        @keyframes pulse {
            0% { opacity: 0.4; }
            50% { opacity: 1; }
            100% { opacity: 0.4; }
        }
        .quick-nav {
            display: flex;
            justify-content: center;
            gap: 15px;
            margin-top: 20px;
        }
        .quick-nav a {
            color: var(--primary);
            text-decoration: none;
            font-size: 13px;
            font-weight: 600;
            padding: 7px 16px;
            border: 1px solid var(--border);
            border-radius: 6px;
            background: white;
            transition: all 0.2s;
        }
        .quick-nav a:hover {
            background: var(--primary);
            color: white;
            border-color: var(--primary);
        }
        .stats-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
            gap: 20px;
            margin-bottom: 40px;
        }
        .stat-card {
            background: white;
            border: 1px solid var(--border);
            border-radius: 12px;
            padding: 24px;
            box-shadow: 0 4px 15px rgba(150, 61, 99, 0.04);
            position: relative;
            overflow: hidden;
        }
        .stat-card::before {
            content: '';
            position: absolute;
            top: 0; left: 0; right: 0;
            height: 4px;
            background: var(--primary);
        }
        .stat-card p {
            font-size: 12px;
            text-transform: uppercase;
            letter-spacing: 1px;
            color: var(--text-muted);
            margin-bottom: 8px;
        }
        .stat-card h2 {
            font-family: 'Cormorant Garamond', serif;
            font-size: 34px;
            color: var(--text-main);
            margin-bottom: 4px;
        }
        .stat-card span {
            font-size: 12px;
            color: var(--primary);
            font-weight: 500;
        }
        .section-title {
            font-family: 'Cormorant Garamond', serif;
            font-size: 28px;
            color: var(--primary-dark);
            margin: 40px 0 20px;
            display: flex;
            align-items: center;
            gap: 12px;
        }
        .section-title::after {
            content: '';
            flex: 1;
            height: 1px;
            background: var(--border);
        }
        .schema-card {
            background: white;
            border: 1px solid var(--border);
            border-radius: 12px;
            padding: 24px;
            margin-bottom: 30px;
        }
        .schema-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 16px;
        }
        .table-box {
            border: 1px solid var(--border);
            border-radius: 8px;
            padding: 16px;
            background: #fffafa;
        }
        .table-header {
            font-weight: 700;
            color: var(--primary-dark);
            font-size: 15px;
            margin-bottom: 8px;
            display: flex;
            justify-content: space-between;
        }
        .table-fields {
            font-family: monospace;
            font-size: 12px;
            color: #555;
            line-height: 1.8;
        }
        .table-fields span.pk { color: #d32f2f; font-weight: bold; }
        .table-fields span.fk { color: #1976d2; font-weight: bold; }
        .endpoints-list {
            display: flex;
            flex-direction: column;
            gap: 14px;
        }
        .endpoint-card {
            background: white;
            border: 1px solid var(--border);
            border-radius: 10px;
            padding: 18px 22px;
            display: flex;
            flex-direction: column;
            gap: 8px;
            transition: transform 0.15s, box-shadow 0.15s;
        }
        .endpoint-card:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 18px rgba(150, 61, 99, 0.08);
        }
        .endpoint-row {
            display: flex;
            align-items: center;
            gap: 14px;
            flex-wrap: wrap;
        }
        .method {
            font-size: 11px;
            font-weight: 700;
            padding: 4px 10px;
            border-radius: 6px;
            letter-spacing: 0.5px;
            text-transform: uppercase;
        }
        .method.get { background: #e3f2fd; color: #1565c0; }
        .method.post { background: #e8f5e9; color: #2e7d32; }
        .method.put { background: #fff3e0; color: #e65100; }
        .method.delete { background: #ffebee; color: #c62828; }
        .method.patch { background: #f3e5f5; color: #6a1b9a; }
        .path {
            font-family: monospace;
            font-size: 14px;
            font-weight: 600;
            color: var(--text-main);
        }
        .desc {
            font-size: 13px;
            color: var(--text-muted);
            flex: 1;
        }
        .try-btn {
            background: var(--primary-light);
            color: var(--primary);
            border: 1px solid var(--border);
            padding: 5px 12px;
            border-radius: 6px;
            font-size: 12px;
            font-weight: 600;
            cursor: pointer;
            text-decoration: none;
        }
        .try-btn:hover {
            background: var(--primary);
            color: white;
        }
    </style>
</head>
<body>
    <div class="container">
        <header>
            <img src="/images/logo.png" alt="The Fashion Lab Logo" style="width: 76px; height: 76px; border-radius: 50%; box-shadow: 0 4px 18px rgba(150, 61, 99, 0.15); margin-bottom: 14px; border: 1.5px solid #f0d8e2; background: white; padding: 2px;">
            <p class="tagline">The Fashion Lab — Luxury Store API</p>
            <h1>Backend & Database Architecture</h1>
            <p class="subtitle">
                Fully functional Node.js + SQLite relational backend connected with live persistence,
                e-commerce REST APIs, customer authentication, and real-time dashboard analytics.
            </p>
            <div class="badges">
                <span class="badge"><span class="badge-dot"></span> Backend Engine Online</span>
                <span class="badge"><span class="badge-dot"></span> SQLite 3 Database Connected</span>
                <span class="badge">Node.js Native WAL Mode</span>
            </div>
            <div class="quick-nav">
                <a href="/">← Go to Store Website</a>
                <a href="/shop.html">Shop Catalog</a>
                <a href="/admin.html">Admin Dashboard</a>
                <a href="/api/health" target="_blank">Health JSON Check</a>
            </div>
        </header>

        <!-- LIVE DATABASE STATS -->
        <div class="stats-grid">
            <div class="stat-card">
                <p>Database Products</p>
                <h2>${prodCount}</h2>
                <span>8 Collections Seeded</span>
            </div>
            <div class="stat-card">
                <p>Registered Users</p>
                <h2>${userCount}</h2>
                <span>Admin &amp; Customers</span>
            </div>
            <div class="stat-card">
                <p>Database Orders</p>
                <h2>${orderCount}</h2>
                <span>Live Orders in DB</span>
            </div>
            <div class="stat-card">
                <p>Calculated Revenue</p>
                <h2>₹${revenue.toLocaleString('en-IN')}</h2>
                <span>Dynamic DB Aggregation</span>
            </div>
        </div>

        <!-- RELATIONAL SCHEMA -->
        <h2 class="section-title">Database Design (SQLite Relational Model)</h2>
        <div class="schema-card">
            <div class="schema-grid">
                <div class="table-box">
                    <div class="table-header">
                        <span>users</span>
                        <small>Accounts</small>
                    </div>
                    <div class="table-fields">
                        <span class="pk">id</span> (PK, INTEGER)<br>
                        name (TEXT)<br>
                        email (TEXT, UNIQUE)<br>
                        password (TEXT)<br>
                        role (TEXT, 'customer'|'admin')<br>
                        phone, address (TEXT)<br>
                        created_at (DATETIME)
                    </div>
                </div>

                <div class="table-box">
                    <div class="table-header">
                        <span>products</span>
                        <small>Catalog</small>
                    </div>
                    <div class="table-fields">
                        <span class="pk">id</span> (PK, INTEGER)<br>
                        name (TEXT)<br>
                        category (TEXT)<br>
                        price (REAL)<br>
                        image (TEXT)<br>
                        description (TEXT)<br>
                        status (TEXT, 'Available')<br>
                        created_at (DATETIME)
                    </div>
                </div>

                <div class="table-box">
                    <div class="table-header">
                        <span>categories</span>
                        <small>Taxonomy</small>
                    </div>
                    <div class="table-fields">
                        <span class="pk">id</span> (PK, INTEGER)<br>
                        name (TEXT, UNIQUE)<br>
                        slug (TEXT, UNIQUE)<br>
                        icon (TEXT)<br>
                        description (TEXT)<br>
                        display_order (INTEGER)
                    </div>
                </div>

                <div class="table-box">
                    <div class="table-header">
                        <span>orders</span>
                        <small>Transactions</small>
                    </div>
                    <div class="table-fields">
                        <span class="pk">id</span> (PK, INTEGER)<br>
                        order_number (TEXT, UNIQUE)<br>
                        <span class="fk">user_id</span> (FK users.id)<br>
                        customer_name, email, phone<br>
                        address, city, pincode<br>
                        payment_method, status<br>
                        subtotal, delivery_charge, total<br>
                        created_at (DATETIME)
                    </div>
                </div>

                <div class="table-box">
                    <div class="table-header">
                        <span>order_items</span>
                        <small>Line Items</small>
                    </div>
                    <div class="table-fields">
                        <span class="pk">id</span> (PK, INTEGER)<br>
                        <span class="fk">order_id</span> (FK orders.id CASCADE)<br>
                        <span class="fk">product_id</span> (FK products.id)<br>
                        product_name, category, image<br>
                        size, price, quantity, item_total
                    </div>
                </div>

                <div class="table-box">
                    <div class="table-header">
                        <span>cart_items &amp; wishlist</span>
                        <small>User State</small>
                    </div>
                    <div class="table-fields">
                        <span class="pk">id</span> (PK, INTEGER)<br>
                        session_id / <span class="fk">user_id</span><br>
                        <span class="fk">product_id</span> (FK products.id)<br>
                        size, quantity<br>
                        created_at (DATETIME)
                    </div>
                </div>
            </div>
        </div>

        <!-- REST API ENDPOINTS -->
        <h2 class="section-title">RESTful API Endpoints</h2>
        <div class="endpoints-list">
            <!-- Products -->
            <div class="endpoint-card">
                <div class="endpoint-row">
                    <span class="method get">GET</span>
                    <span class="path">/api/products</span>
                    <span class="desc">Query products with filters (?category=Dresses&search=Merlot&sort=price-low)</span>
                    <a href="/api/products" target="_blank" class="try-btn">Test ↗</a>
                </div>
            </div>

            <div class="endpoint-card">
                <div class="endpoint-row">
                    <span class="method get">GET</span>
                    <span class="path">/api/categories</span>
                    <span class="desc">Retrieve all 8 product categories with live item counts</span>
                    <a href="/api/categories" target="_blank" class="try-btn">Test ↗</a>
                </div>
            </div>

            <div class="endpoint-card">
                <div class="endpoint-row">
                    <span class="method get">GET</span>
                    <span class="path">/api/products/:id</span>
                    <span class="desc">Retrieve single product details and related recommendations</span>
                    <a href="/api/products/1" target="_blank" class="try-btn">Test ↗</a>
                </div>
            </div>

            <div class="endpoint-card">
                <div class="endpoint-row">
                    <span class="method post">POST</span>
                    <span class="path">/api/products</span>
                    <span class="desc">Add a new product to database (Admin authenticated or via Dashboard)</span>
                </div>
            </div>

            <div class="endpoint-card">
                <div class="endpoint-row">
                    <span class="method delete">DELETE</span>
                    <span class="path">/api/products/:id</span>
                    <span class="desc">Remove a product from the database</span>
                </div>
            </div>

            <!-- Auth -->
            <div class="endpoint-card">
                <div class="endpoint-row">
                    <span class="method post">POST</span>
                    <span class="path">/api/auth/register</span>
                    <span class="desc">Create a new customer account with name, email, password</span>
                </div>
            </div>

            <div class="endpoint-card">
                <div class="endpoint-row">
                    <span class="method post">POST</span>
                    <span class="path">/api/auth/login</span>
                    <span class="desc">Authenticate user credentials and retrieve customer/admin profile</span>
                </div>
            </div>

            <!-- Orders -->
            <div class="endpoint-card">
                <div class="endpoint-row">
                    <span class="method post">POST</span>
                    <span class="path">/api/orders</span>
                    <span class="desc">Place customer order with delivery details and atomic item persistence</span>
                </div>
            </div>

            <div class="endpoint-card">
                <div class="endpoint-row">
                    <span class="method get">GET</span>
                    <span class="path">/api/orders</span>
                    <span class="desc">Retrieve orders (?userId=... or ?email=...) with line items</span>
                    <a href="/api/orders" target="_blank" class="try-btn">Test ↗</a>
                </div>
            </div>

            <!-- Admin -->
            <div class="endpoint-card">
                <div class="endpoint-row">
                    <span class="method get">GET</span>
                    <span class="path">/api/admin/stats</span>
                    <span class="desc">Live aggregated statistics: revenue, counts, recent orders, categories</span>
                    <a href="/api/admin/stats" target="_blank" class="try-btn">Test ↗</a>
                </div>
            </div>

            <div class="endpoint-card">
                <div class="endpoint-row">
                    <span class="method get">GET</span>
                    <span class="path">/api/admin/customers</span>
                    <span class="desc">Customer analytics with total orders placed and lifetime spend</span>
                    <a href="/api/admin/customers" target="_blank" class="try-btn">Test ↗</a>
                </div>
            </div>

            <div class="endpoint-card">
                <div class="endpoint-row">
                    <span class="method patch">PATCH</span>
                    <span class="path">/api/admin/orders/:id/status</span>
                    <span class="desc">Update status: Placed | Processing | Confirmed | Shipped | Delivered | Cancelled</span>
                </div>
            </div>

            <div class="endpoint-card">
                <div class="endpoint-row">
                    <span class="method get">GET</span>
                    <span class="path">/api/admin/database-info</span>
                    <span class="desc">Inspect table-level row counts and engine health</span>
                    <a href="/api/admin/database-info" target="_blank" class="try-btn">Test ↗</a>
                </div>
            </div>
        </div>
    </div>
</body>
</html>
        `);
    } catch (err) {
        res.status(500).send('Error generating API Explorer');
    }
});

// Update package.json scripts to start this server easily
app.listen(PORT, () => {
    console.log(`\n✦ The Fashion Lab Backend Server running at http://localhost:${PORT}`);
    console.log(`✦ Interactive API & DB Explorer: http://localhost:${PORT}/api`);
    console.log(`✦ Storefront: http://localhost:${PORT}/index.html`);
    console.log(`✦ Admin Dashboard: http://localhost:${PORT}/admin.html\n`);
});

module.exports = app;
