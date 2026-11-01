const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const fs = require('fs');

// Ensure data directory exists
const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'fashion_lab.db');
const db = new DatabaseSync(dbPath);

// Enable WAL mode & foreign keys for concurrency and integrity
db.exec('PRAGMA foreign_keys = ON;');

// Initialize Tables
function initSchema() {
    db.exec(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL COLLATE NOCASE,
            password TEXT NOT NULL,
            role TEXT NOT NULL DEFAULT 'customer',
            phone TEXT,
            address TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS categories (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT UNIQUE NOT NULL,
            slug TEXT UNIQUE NOT NULL,
            icon TEXT,
            description TEXT,
            display_order INTEGER DEFAULT 0
        );

        CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            category TEXT NOT NULL,
            price REAL NOT NULL,
            image TEXT NOT NULL,
            description TEXT,
            status TEXT NOT NULL DEFAULT 'Available',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            order_number TEXT UNIQUE NOT NULL,
            user_id INTEGER,
            customer_name TEXT NOT NULL,
            customer_email TEXT NOT NULL,
            customer_phone TEXT NOT NULL,
            address TEXT NOT NULL,
            city TEXT NOT NULL,
            pincode TEXT NOT NULL,
            payment_method TEXT NOT NULL DEFAULT 'Cash on Delivery',
            payment_status TEXT NOT NULL DEFAULT 'Pending',
            status TEXT NOT NULL DEFAULT 'Processing',
            subtotal REAL NOT NULL,
            delivery_charge REAL NOT NULL DEFAULT 99,
            total_amount REAL NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
        );

        CREATE TABLE IF NOT EXISTS order_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            order_id INTEGER NOT NULL,
            product_id INTEGER,
            product_name TEXT NOT NULL,
            product_category TEXT,
            product_image TEXT,
            size TEXT NOT NULL,
            price REAL NOT NULL,
            quantity INTEGER NOT NULL DEFAULT 1,
            item_total REAL NOT NULL,
            FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS cart_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            session_id TEXT NOT NULL,
            user_id INTEGER,
            product_id INTEGER NOT NULL,
            size TEXT NOT NULL,
            quantity INTEGER NOT NULL DEFAULT 1,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS wishlist_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            session_id TEXT NOT NULL,
            user_id INTEGER,
            product_id INTEGER NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
            UNIQUE(session_id, product_id)
        );
    `);
}

// Collections definition matching frontend products.js
const collections = [
    ["Dresses", "dress", [
        "Sunshine Yellow Maxi", "Midnight Black Mini", "Merlot Elegance",
        "Black Off-Shoulder Maxi", "Blue Princess Dream", "Noir Shoulder Mini",
        "Golden Hour Maxi", "Black Butterfly Muse", "Buttercream Beauty",
        "Burgundy Belle", "Pink Satin Romance", "Wine Red Affair",
        "Pink Petal Muse", "Blush Garden", "Ivory Grace", "Merlot Nights",
        "Bluebell Mini", "Pink Satin Dream", "Sky Blue Darling", "Pistachio Princess"
    ]],
    ["Tops", "top", [
        "Pink Petal Muse", "The Paris Stripe", "Daisy Dream Crop", "Olive Crush",
        "Midnight Blue", "Ivory Charm", "Midnight Muse", "Emerald Flow",
        "Noir Casual", "Ivory Zip Muse", "Cherry Pop Tee", "Floral Daydream",
        "Blush & Grey", "Burgundy Bloom", "Noir Everyday", "Lavender Muse",
        "Ivory Grace", "Ocean Breeze", "Navy Nights", "Cloud Nine"
    ]],
    ["Shirts", "shirt", [
        "Grey Elegance", "Buttercup Fit", "Merlot Muse", "Pink Pinstripe",
        "The Formal Edit", "Midnight Classic", "Cherry Fitted Shirt",
        "Ivory Essential", "Snowfall Fit", "Blush Hour"
    ]],
    ["Jeans", "jeans", [
        "Vintage Wash", "Blue Crush", "Sky Blue Dreams", "Ashen Denim",
        "Blue Bow Affair", "Icy Blue Baggy", "Midnight Cargo",
        "Washed Blue Muse", "Grey Matter", "The Perfect Slouch"
    ]],
    ["Trousers", "trouser", [
        "Peach Please", "Noir Lounge", "Midnight Fit", "Silver Lining",
        "Latte Luxe", "Ruffle Affair", "Cherry Red", "Noir & Ivory",
        "Grey Cloud Baggy", "Ivory Slouch"
    ]],
    ["T-Shirts", "tshirt", [
        "Daisy Doodle Tee", "The Oversized Ivory", "Noir Fitted Tee",
        "Grey Cloud Off-Shoulder", "Midnight Jersey", "Cherry Sport Jersey",
        "Navy Everyday", "Red Rush Jersey", "Navy Muse", "Blue Hour Jersey"
    ]],
    ["Skirts", "skirt", [
        "Blue Belle Maxi", "Midnight Mini", "Pink Checkered Charm",
        "Ivory Flow", "Noir Elegance", "Little Black Skirt", "Mocha Mini",
        "Floral Daydream", "Noir Check Mini", "Cocoa Crush"
    ]],
    ["Sweaters", "sweater", [
        "Vanilla Cloud", "Mocha Sunday", "Cocoa Stripes", "Pink Marshmallow",
        "Pink Bow Dreams", "Cherry Heart Cardigan", "Mocha Off-Shoulder",
        "Blush Bow Cardigan", "Ivory Comfort", "Baby Blue Bliss"
    ]]
];

const categoryIcons = {
    "Dresses": "♡",
    "Tops": "✿",
    "Shirts": "◇",
    "Jeans": "✦",
    "Trousers": "♡",
    "T-Shirts": "✿",
    "Skirts": "◇",
    "Sweaters": "✦"
};

// Seed initial data if tables are empty
function seedData() {
    // 1. Seed Categories
    const categoryCount = db.prepare('SELECT COUNT(*) as count FROM categories').get().count;
    if (categoryCount === 0) {
        const insertCategory = db.prepare(`
            INSERT INTO categories (name, slug, icon, description, display_order)
            VALUES (?, ?, ?, ?, ?)
        `);
        collections.forEach(([categoryName], idx) => {
            const slug = categoryName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
            const icon = categoryIcons[categoryName] || '✦';
            const desc = `Explore our bespoke ${categoryName.toLowerCase()} collection.`;
            insertCategory.run(categoryName, slug, icon, desc, idx + 1);
        });
    }

    // 2. Seed Users
    const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
    if (userCount === 0) {
        const insertUser = db.prepare(`
            INSERT INTO users (name, email, password, role, phone, address)
            VALUES (?, ?, ?, ?, ?, ?)
        `);
        // Admin user
        insertUser.run(
            'The Fashion Lab Admin',
            'admin@thefashionlab.com',
            'admin123',
            'admin',
            '+91 98765 43210',
            'Headquarters, Fashion Avenue, Mumbai'
        );
        // Demo Customers
        insertUser.run(
            'Anushka Kaushal',
            'anushka@thefashionlab.com',
            'anushka123',
            'customer',
            '+91 98200 12345',
            'Bungalow 4, Bandra West, Mumbai, MH - 400050'
        );
        insertUser.run(
            'Riya Sen',
            'riya@thefashionlab.com',
            'riya123',
            'customer',
            '+91 97110 54321',
            'Flat 302, Green Glen Layout, Bellandur, Bengaluru, KA - 560103'
        );
    }

    // 3. Seed Products
    const productCount = db.prepare('SELECT COUNT(*) as count FROM products').get().count;
    if (productCount === 0) {
        const insertProduct = db.prepare(`
            INSERT INTO products (name, category, price, image, description, status)
            VALUES (?, ?, ?, ?, ?, ?)
        `);

        collections.forEach(([category, prefix, names]) => {
            names.forEach((name, index) => {
                const imgNum = String(index + 1).padStart(2, '0');
                const imagePath = `images/${prefix}-${imgNum}.jpg`;
                const price = 799 + index * 100;
                const desc = `Handcrafted luxury piece: ${name}. Tailored to perfection with signature aesthetic and premium fabric.`;
                insertProduct.run(name, category, price, imagePath, desc, 'Available');
            });
        });
    }

    // 4. Seed initial orders if empty
    const orderCount = db.prepare('SELECT COUNT(*) as count FROM orders').get().count;
    if (orderCount === 0) {
        const insertOrder = db.prepare(`
            INSERT INTO orders (order_number, user_id, customer_name, customer_email, customer_phone, address, city, pincode, payment_method, payment_status, status, subtotal, delivery_charge, total_amount, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now', ?))
        `);

        const insertOrderItem = db.prepare(`
            INSERT INTO order_items (order_id, product_id, product_name, product_category, product_image, size, price, quantity, item_total)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        // Order 1
        insertOrder.run(
            'TFL-2026-1001',
            2,
            'Anushka Kaushal',
            'anushka@thefashionlab.com',
            '+91 98200 12345',
            'Bungalow 4, Bandra West',
            'Mumbai',
            '400050',
            'Cash on Delivery',
            'Confirmed',
            'Delivered',
            2797,
            0,
            2797,
            '-3 days'
        );
        insertOrderItem.run(1, 1, 'Sunshine Yellow Maxi', 'Dresses', 'images/dress-01.jpg', 'M', 799, 1, 799);
        insertOrderItem.run(1, 21, 'Pink Petal Muse', 'Tops', 'images/top-01.jpg', 'S', 799, 1, 799);
        insertOrderItem.run(1, 41, 'Grey Elegance', 'Shirts', 'images/shirt-01.jpg', 'M', 1199, 1, 1199);

        // Order 2
        insertOrder.run(
            'TFL-2026-1002',
            3,
            'Riya Sen',
            'riya@thefashionlab.com',
            '+91 97110 54321',
            'Flat 302, Green Glen Layout, Bellandur',
            'Bengaluru',
            '560103',
            'Cash on Delivery',
            'Pending',
            'Shipped',
            1898,
            99,
            1997,
            '-1 days'
        );
        insertOrderItem.run(2, 51, 'Vintage Wash', 'Jeans', 'images/jeans-01.jpg', 'M', 899, 1, 899);
        insertOrderItem.run(2, 91, 'Vanilla Cloud', 'Sweaters', 'images/sweater-01.jpg', 'S', 999, 1, 999);

        // Order 3
        insertOrder.run(
            'TFL-2026-1003',
            null,
            'Mehak Sharma',
            'mehak.sharma@example.com',
            '+91 99887 66554',
            'C-14, Hauz Khas',
            'New Delhi',
            '110016',
            'Cash on Delivery',
            'Pending',
            'Processing',
            3498,
            0,
            3498,
            '-2 hours'
        );
        insertOrderItem.run(3, 3, 'Merlot Elegance', 'Dresses', 'images/dress-03.jpg', 'L', 999, 2, 1998);
        insertOrderItem.run(3, 71, 'Daisy Doodle Tee', 'T-Shirts', 'images/tshirt-01.jpg', 'M', 1500, 1, 1500);
    }
}

// Initialize schema & seeds
initSchema();
seedData();

module.exports = {
    db,
    queryAll: (sql, params = []) => {
        const stmt = db.prepare(sql);
        return stmt.all(...params);
    },
    queryOne: (sql, params = []) => {
        const stmt = db.prepare(sql);
        return stmt.get(...params);
    },
    execute: (sql, params = []) => {
        const stmt = db.prepare(sql);
        return stmt.run(...params);
    }
};
