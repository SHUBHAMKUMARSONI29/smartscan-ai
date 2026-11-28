-- ===============================================================
-- SmartScan AI – MySQL Database Schema
-- Database: smartscan_db
-- ===============================================================

CREATE DATABASE IF NOT EXISTS smartscan_db 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE smartscan_db;

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Products Table
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_name VARCHAR(255) NOT NULL,
    brand VARCHAR(150) DEFAULT 'Unknown Brand',
    category VARCHAR(100) DEFAULT 'General',
    product_type VARCHAR(100) DEFAULT 'Packaged Goods',
    package_size VARCHAR(100) DEFAULT 'Standard',
    description TEXT,
    barcode VARCHAR(100) UNIQUE NULL,
    specifications JSON NULL,
    ingredients TEXT NULL,
    price_estimates JSON NULL,
    similar_products JSON NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_barcode (barcode),
    INDEX idx_category (category),
    INDEX idx_brand (brand)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Scan History Table
CREATE TABLE IF NOT EXISTS scan_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL,
    product_id INT NOT NULL,
    image_path VARCHAR(500) NULL,
    confidence ENUM('high', 'medium', 'low', 'uncertain') DEFAULT 'high',
    scanned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_scanned_at (scanned_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed Sample Products
INSERT INTO products (product_name, brand, category, product_type, package_size, description, barcode, specifications, ingredients, price_estimates, similar_products)
VALUES 
(
    'Classic Salted Potato Chips',
    'Lays',
    'Food & Snacks',
    'Potato Chips',
    '52g / 1.83 oz',
    'Crispy and golden potato chips seasoned with natural salt, providing a classic savory crunch.',
    '8901491101837',
    '{"Crispiness": "High", "Flavor": "Classic Salted", "Vegetarian": "Yes"}',
    'Potatoes, Edible Vegetable Oil (Palmolein), Iodized Salt (1%).',
    '[{"store": "Amazon", "price": "$1.49 / ₹20", "link": "https://www.amazon.com", "verified": true, "updated": "Recent"}, {"store": "Supermarket", "price": "$1.29 / ₹20", "link": "https://www.walmart.com", "verified": true, "updated": "Recent"}]',
    '[{"name": "Pringles Original", "brand": "Pringles", "category": "Food & Snacks", "match": "94%"}, {"name": "Doritos Nacho Cheese", "brand": "Doritos", "category": "Food & Snacks", "match": "88%"}]'
),
(
    'Sparkling Cola Soft Drink',
    'Coca-Cola',
    'Beverages',
    'Carbonated Drink',
    '330ml Can',
    'Original carbonated cola soft drink with natural flavors and caffeine for crisp, refreshing taste.',
    '5449000000996',
    '{"Volume": "330ml", "Calories": "139 kcal", "Serving Size": "1 Can"}',
    'Carbonated Water, Sugar, Color (Caramel E150d), Acid (Phosphoric Acid), Natural Flavours including Caffeine.',
    '[{"store": "Walmart", "price": "$1.99 / ₹40", "link": "https://www.walmart.com", "verified": true, "updated": "Recent"}, {"store": "Amazon Fresh", "price": "$1.89 / ₹40", "link": "https://www.amazon.com", "verified": true, "updated": "Recent"}]',
    '[{"name": "Pepsi Cola", "brand": "PepsiCo", "category": "Beverages", "match": "96%"}, {"name": "Thums Up Charged", "brand": "Coca-Cola", "category": "Beverages", "match": "90%"}]'
),
(
    'Pure Green Tea with Honey & Lemon',
    'Lipton',
    'Beverages',
    'Herbal & Green Tea',
    '25 Tea Bags (50g)',
    'Refreshing antioxidant-rich green tea leaves infused with subtle natural lemon and honey aroma.',
    '8901030018420',
    '{"Caffeine": "Low", "Packaging": "Individually wrapped envelopes", "Organic": "Yes"}',
    'Green Tea (98.5%), Natural Lemon & Honey Flavor (1.5%).',
    '[{"store": "Target", "price": "$3.49 / ₹180", "link": "https://www.target.com", "verified": true, "updated": "Recent"}, {"store": "Amazon", "price": "$3.29 / ₹170", "link": "https://www.amazon.com", "verified": true, "updated": "Recent"}]',
    '[{"name": "Twinings Pure Green Tea", "brand": "Twinings", "category": "Beverages", "match": "92%"}, {"name": "Tetley Green Tea Lemon", "brand": "Tata Tea", "category": "Beverages", "match": "91%"}]'
),
(
    'Hydrating Gentle Skin Cleanser',
    'Cetaphil',
    'Personal Care',
    'Facial Cleanser',
    '250ml',
    'Dermatologist-recommended non-comedogenic gentle foaming lotion for normal to sensitive skin.',
    '302993910051',
    '{"Skin Type": "Sensitive / Normal", "Fragrance-Free": "Yes", "Dermatologist Tested": "Yes"}',
    'Purified Water, Glycerin, Cetearyl Alcohol, Panthenol, Niacinamide, Sodium Benzoate.',
    '[{"store": "CVS Pharmacy", "price": "$11.99 / ₹450", "link": "https://www.cvs.com", "verified": true, "updated": "Recent"}, {"store": "Amazon Beauty", "price": "$10.49 / ₹420", "link": "https://www.amazon.com", "verified": true, "updated": "Recent"}]',
    '[{"name": "CeraVe Hydrating Facial Cleanser", "brand": "CeraVe", "category": "Personal Care", "match": "95%"}, {"name": "Neutrogena Hydro Boost", "brand": "Neutrogena", "category": "Personal Care", "match": "87%"}]'
)
ON DUPLICATE KEY UPDATE product_name=VALUES(product_name);
