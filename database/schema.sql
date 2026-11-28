-- SmartScan AI Database Schema
-- Database: smartscan_db

CREATE DATABASE IF NOT EXISTS smartscan_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE smartscan_db;

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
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
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Scan History Table
CREATE TABLE IF NOT EXISTS scan_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL,
    product_id INT NOT NULL,
    image_path VARCHAR(255) NULL,
    confidence VARCHAR(50) DEFAULT 'high',
    scanned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_scan_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_scan_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed Sample Data for Testing & Barcode Demonstration
INSERT INTO users (id, name, email, password_hash) 
VALUES (1, 'Guest User', 'guest@smartscan.ai', 'pbkdf2:sha256:guest_demo_hash')
ON DUPLICATE KEY UPDATE name=name;

INSERT INTO products (id, product_name, brand, category, product_type, package_size, description, barcode, specifications, ingredients, price_estimates, similar_products)
VALUES 
(
    1,
    'Classic Salted Potato Chips',
    'Lay''s',
    'Food & Snacks',
    'Snack Chips',
    '52g / 1.83 oz',
    'Crispy and thinly sliced golden potatoes delicately seasoned with pure salt. A world-renowned snacking staple.',
    '8901491101837',
    '{"Net Weight": "52g", "Shelf Life": "4 Months", "Dietary": "Vegetarian", "Storage": "Store in a cool dry place"}',
    'Potatoes, Edible Vegetable Oil (Palmolein, Rice Bran Oil), Iodized Salt (1%).',
    '[{"store": "Amazon Pantry", "price": "₹20 / $0.99", "link": "https://amazon.com", "verified": true, "updated": "Today"}, {"store": "Walmart", "price": "₹22 / $1.09", "link": "https://walmart.com", "verified": true, "updated": "Today"}, {"store": "Blinkit / Instamart", "price": "₹20 / $0.99", "link": "https://blinkit.com", "verified": true, "updated": "Today"}]',
    '[{"name": "Pringles Original", "brand": "Pringles", "category": "Snacks", "match": "94%"}, {"name": "Doritos Nacho Cheese", "brand": "Doritos", "category": "Snacks", "match": "88%"}, {"name": "Kettle Brand Sea Salt", "brand": "Kettle", "category": "Snacks", "match": "85%"}]'
),
(
    2,
    'Sparkling Cola Soft Drink',
    'Coca-Cola',
    'Beverages',
    'Carbonated Drink',
    '330ml Can',
    'Refreshing, effervescent caramel-flavored carbonated beverage with natural flavors and caffeine for an uplifting taste.',
    '5449000000996',
    '{"Volume": "330 ml", "Container": "Recyclable Aluminum Can", "Calories": "140 kcal", "Caffeine": "32 mg"}',
    'Carbonated Water, Sugar, Caramel Color (E150d), Phosphoric Acid, Natural Flavors, Caffeine.',
    '[{"store": "Walmart", "price": "$1.25", "link": "https://walmart.com", "verified": true, "updated": "Today"}, {"store": "Target", "price": "$1.39", "link": "https://target.com", "verified": true, "updated": "Today"}, {"store": "Local Mart", "price": "$1.20", "link": "#", "verified": true, "updated": "Today"}]',
    '[{"name": "Pepsi Regular Cola", "brand": "Pepsi", "category": "Beverages", "match": "96%"}, {"name": "Dr Pepper", "brand": "Keurig Dr Pepper", "category": "Beverages", "match": "84%"}, {"name": "Coca-Cola Zero Sugar", "brand": "Coca-Cola", "category": "Beverages", "match": "92%"}]'
),
(
    3,
    'Ultra-Gentle Daily Facial Cleanser',
    'CeraVe',
    'Personal Care & Cosmetics',
    'Skincare Cleanser',
    '236ml (8 fl oz)',
    'Hydrating and non-foaming gentle lotion cleanser developed with dermatologists, featuring 3 essential ceramides and hyaluronic acid.',
    '3337875597180',
    '{"Skin Type": "Normal to Dry", "Paraben-Free": "Yes", "Fragrance": "Fragrance-Free", "Certifications": "National Eczema Association Accepted"}',
    'Purified Water, Glycerin, Cetearyl Alcohol, Ceramide NP, Ceramide AP, Ceramide EOP, Hyaluronic Acid, Cholesterol, Carbomer.',
    '[{"store": "Amazon", "price": "$14.99", "link": "https://amazon.com", "verified": true, "updated": "Today"}, {"store": "Ulta Beauty", "price": "$15.49", "link": "https://ulta.com", "verified": true, "updated": "Today"}, {"store": "Target", "price": "$14.69", "link": "https://target.com", "verified": true, "updated": "Today"}]',
    '[{"name": "Cetaphil Gentle Skin Cleanser", "brand": "Cetaphil", "category": "Skincare", "match": "95%"}, {"name": "La Roche-Posay Toleriane", "brand": "La Roche-Posay", "category": "Skincare", "match": "91%"}, {"name": "Neutrogena Hydro Boost", "brand": "Neutrogena", "category": "Skincare", "match": "87%"}]'
)
ON DUPLICATE KEY UPDATE product_name=product_name;
