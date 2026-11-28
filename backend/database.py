import json
import sqlite3
import logging
from datetime import datetime
from config import Config

logger = logging.getLogger("smartscan.database")
logger.setLevel(logging.INFO)

# Global flag to track which engine is active
DB_ENGINE = "unknown"

def get_mysql_connection():
    """Attempt connecting to MySQL server."""
    try:
        import mysql.connector
        from mysql.connector import errorcode
        
        conn = mysql.connector.connect(
            host=Config.DB_HOST,
            port=Config.DB_PORT,
            user=Config.DB_USER,
            password=Config.DB_PASSWORD,
            database=Config.DB_NAME,
            charset="utf8mb4",
            collation="utf8mb4_unicode_ci"
        )
        return conn, "mysql"
    except Exception as e:
        # If database doesn't exist, try connecting without DB to create it
        try:
            import mysql.connector
            temp_conn = mysql.connector.connect(
                host=Config.DB_HOST,
                port=Config.DB_PORT,
                user=Config.DB_USER,
                password=Config.DB_PASSWORD
            )
            cursor = temp_conn.cursor()
            cursor.execute(f"CREATE DATABASE IF NOT EXISTS {Config.DB_NAME} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;")
            temp_conn.commit()
            cursor.close()
            temp_conn.close()
            
            # Reconnect with DB
            conn = mysql.connector.connect(
                host=Config.DB_HOST,
                port=Config.DB_PORT,
                user=Config.DB_USER,
                password=Config.DB_PASSWORD,
                database=Config.DB_NAME,
                charset="utf8mb4",
                collation="utf8mb4_unicode_ci"
            )
            return conn, "mysql"
        except Exception as inner_err:
            return None, str(e)

def get_db():
    """Returns an active database connection and engine type ('mysql' or 'sqlite')."""
    global DB_ENGINE
    mysql_conn, err = get_mysql_connection()
    if mysql_conn:
        DB_ENGINE = "mysql"
        return mysql_conn, "mysql"
    
    # Fallback to local SQLite database
    DB_ENGINE = "sqlite"
    sqlite_conn = sqlite3.connect(Config.SQLITE_PATH)
    sqlite_conn.row_factory = sqlite3.Row
    return sqlite_conn, "sqlite"

def init_db():
    """Initializes tables and seed data for the active database engine."""
    conn, engine = get_db()
    cursor = conn.cursor()
    
    if engine == "mysql":
        logger.info("Initializing MySQL database schema for smartscan_db...")
        # Users
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(100) NOT NULL,
            email VARCHAR(150) NOT NULL UNIQUE,
            password_hash VARCHAR(255) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
        """)
        # Products
        cursor.execute("""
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
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
        """)
        # Scan History
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS scan_history (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT NULL,
            product_id INT NOT NULL,
            image_path VARCHAR(255) NULL,
            confidence VARCHAR(50) DEFAULT 'high',
            scanned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            CONSTRAINT fk_scan_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
            CONSTRAINT fk_scan_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
        """)
        conn.commit()
    else:
        logger.info("MySQL unavailable or not configured. Initializing SQLite database schema fallback...")
        # Users
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        """)
        # Products
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            product_name TEXT NOT NULL,
            brand TEXT DEFAULT 'Unknown Brand',
            category TEXT DEFAULT 'General',
            product_type TEXT DEFAULT 'Packaged Goods',
            package_size TEXT DEFAULT 'Standard',
            description TEXT,
            barcode TEXT UNIQUE,
            specifications TEXT,
            ingredients TEXT,
            price_estimates TEXT,
            similar_products TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        """)
        # Scan History
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS scan_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NULL,
            product_id INTEGER NOT NULL,
            image_path TEXT,
            confidence TEXT DEFAULT 'high',
            scanned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
            FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
        );
        """)
        conn.commit()
        
    _seed_initial_data(conn, engine)
    cursor.close()
    conn.close()

def _seed_initial_data(conn, engine):
    """Seed sample catalog products if table is empty."""
    cursor = conn.cursor()
    cursor.execute("SELECT COUNT(*) FROM products")
    count = cursor.fetchone()[0]
    if count == 0:
        logger.info("Seeding initial products catalog...")
        sample_products = [
            (
                "Classic Salted Potato Chips", "Lay's", "Food & Snacks", "Snack Chips", "52g / 1.83 oz",
                "Crispy and thinly sliced golden potatoes delicately seasoned with pure salt. A world-renowned snacking staple.",
                "8901491101837",
                json.dumps({"Net Weight": "52g", "Shelf Life": "4 Months", "Dietary": "Vegetarian", "Storage": "Store in a cool dry place"}),
                "Potatoes, Edible Vegetable Oil (Palmolein, Rice Bran Oil), Iodized Salt (1%).",
                json.dumps([
                    {"store": "Amazon Pantry", "price": "₹20 / $0.99", "link": "https://amazon.com", "verified": True, "updated": "Today"},
                    {"store": "Walmart", "price": "₹22 / $1.09", "link": "https://walmart.com", "verified": True, "updated": "Today"},
                    {"store": "Instamart / Blinkit", "price": "₹20 / $0.99", "link": "https://blinkit.com", "verified": True, "updated": "Today"}
                ]),
                json.dumps([
                    {"name": "Pringles Original", "brand": "Pringles", "category": "Snacks", "match": "94%"},
                    {"name": "Doritos Nacho Cheese", "brand": "Doritos", "category": "Snacks", "match": "88%"},
                    {"name": "Kettle Brand Sea Salt", "brand": "Kettle", "category": "Snacks", "match": "85%"}
                ])
            ),
            (
                "Sparkling Cola Soft Drink", "Coca-Cola", "Beverages", "Carbonated Drink", "330ml Can",
                "Refreshing, effervescent caramel-flavored carbonated beverage with natural flavors and caffeine for an uplifting taste.",
                "5449000000996",
                json.dumps({"Volume": "330 ml", "Container": "Recyclable Aluminum Can", "Calories": "140 kcal", "Caffeine": "32 mg"}),
                "Carbonated Water, Sugar, Caramel Color (E150d), Phosphoric Acid, Natural Flavors, Caffeine.",
                json.dumps([
                    {"store": "Walmart", "price": "$1.25", "link": "https://walmart.com", "verified": True, "updated": "Today"},
                    {"store": "Target", "price": "$1.39", "link": "https://target.com", "verified": True, "updated": "Today"},
                    {"store": "Local Supermarket", "price": "$1.20", "link": "#", "verified": True, "updated": "Today"}
                ]),
                json.dumps([
                    {"name": "Pepsi Regular Cola", "brand": "Pepsi", "category": "Beverages", "match": "96%"},
                    {"name": "Dr Pepper", "brand": "Keurig Dr Pepper", "category": "Beverages", "match": "84%"},
                    {"name": "Coca-Cola Zero Sugar", "brand": "Coca-Cola", "category": "Beverages", "match": "92%"}
                ])
            ),
            (
                "Ultra-Gentle Daily Facial Cleanser", "CeraVe", "Personal Care & Cosmetics", "Skincare Cleanser", "236ml (8 fl oz)",
                "Hydrating and non-foaming gentle lotion cleanser developed with dermatologists, featuring 3 essential ceramides and hyaluronic acid.",
                "3337875597180",
                json.dumps({"Skin Type": "Normal to Dry", "Paraben-Free": "Yes", "Fragrance": "Fragrance-Free", "Certifications": "National Eczema Association Accepted"}),
                "Purified Water, Glycerin, Cetearyl Alcohol, Ceramide NP, Ceramide AP, Ceramide EOP, Hyaluronic Acid, Cholesterol, Carbomer.",
                json.dumps([
                    {"store": "Amazon", "price": "$14.99", "link": "https://amazon.com", "verified": True, "updated": "Today"},
                    {"store": "Ulta Beauty", "price": "$15.49", "link": "https://ulta.com", "verified": True, "updated": "Today"},
                    {"store": "Target", "price": "$14.69", "link": "https://target.com", "verified": True, "updated": "Today"}
                ]),
                json.dumps([
                    {"name": "Cetaphil Gentle Skin Cleanser", "brand": "Cetaphil", "category": "Skincare", "match": "95%"},
                    {"name": "La Roche-Posay Toleriane", "brand": "La Roche-Posay", "category": "Skincare", "match": "91%"},
                    {"name": "Neutrogena Hydro Boost", "brand": "Neutrogena", "category": "Skincare", "match": "87%"}
                ])
            )
        ]
        
        placeholder = "%s" if engine == "mysql" else "?"
        query = f"""
        INSERT INTO products (product_name, brand, category, product_type, package_size, description, barcode, specifications, ingredients, price_estimates, similar_products)
        VALUES ({','.join([placeholder]*11)})
        """
        for item in sample_products:
            cursor.execute(query, item)
        conn.commit()

def save_scan(product_data, image_path=None, user_id=None):
    """Saves or retrieves a product and logs a scan history entry."""
    conn, engine = get_db()
    cursor = conn.cursor()
    placeholder = "%s" if engine == "mysql" else "?"
    
    # 1. Check if product already exists by barcode or exact name
    product_id = None
    barcode = product_data.get("barcode")
    name = product_data.get("name", "Unknown Product")
    
    if barcode:
        cursor.execute(f"SELECT id FROM products WHERE barcode = {placeholder}", (barcode,))
        row = cursor.fetchone()
        if row:
            product_id = row[0]
            
    if not product_id and name:
        cursor.execute(f"SELECT id FROM products WHERE product_name = {placeholder}", (name,))
        row = cursor.fetchone()
        if row:
            product_id = row[0]
            
    # Serialize JSON fields safely
    specs = json.dumps(product_data.get("specifications", {}))
    prices = json.dumps(product_data.get("price_estimates", []))
    similars = json.dumps(product_data.get("similar_products", []))
    
    if not product_id:
        insert_prod_query = f"""
        INSERT INTO products (product_name, brand, category, product_type, package_size, description, barcode, specifications, ingredients, price_estimates, similar_products)
        VALUES ({placeholder}, {placeholder}, {placeholder}, {placeholder}, {placeholder}, {placeholder}, {placeholder}, {placeholder}, {placeholder}, {placeholder}, {placeholder})
        """
        params = (
            name,
            product_data.get("brand", "Unknown Brand"),
            product_data.get("category", "General"),
            product_data.get("product_type", "Consumer Product"),
            product_data.get("package_size", "Standard"),
            product_data.get("description", ""),
            barcode,
            specs,
            product_data.get("ingredients", ""),
            prices,
            similars
        )
        cursor.execute(insert_prod_query, params)
        conn.commit()
        product_id = cursor.lastrowid
    
    # 2. Insert scan history entry
    confidence = product_data.get("confidence", "high")
    insert_hist_query = f"""
    INSERT INTO scan_history (user_id, product_id, image_path, confidence)
    VALUES ({placeholder}, {placeholder}, {placeholder}, {placeholder})
    """
    cursor.execute(insert_hist_query, (user_id, product_id, image_path, confidence))
    conn.commit()
    scan_id = cursor.lastrowid
    
    cursor.close()
    conn.close()
    
    return {"scan_id": scan_id, "product_id": product_id}

def get_history(limit=50):
    """Retrieves previous scans with associated product information."""
    conn, engine = get_db()
    cursor = conn.cursor()
    
    query = """
    SELECT 
        s.id AS scan_id,
        s.confidence,
        s.image_path,
        s.scanned_at,
        p.id AS product_id,
        p.product_name,
        p.brand,
        p.category,
        p.product_type,
        p.package_size,
        p.description,
        p.barcode,
        p.specifications,
        p.ingredients,
        p.price_estimates,
        p.similar_products
    FROM scan_history s
    JOIN products p ON s.product_id = p.id
    ORDER BY s.scanned_at DESC
    LIMIT ?
    """ if engine == "sqlite" else """
    SELECT 
        s.id AS scan_id,
        s.confidence,
        s.image_path,
        s.scanned_at,
        p.id AS product_id,
        p.product_name,
        p.brand,
        p.category,
        p.product_type,
        p.package_size,
        p.description,
        p.barcode,
        p.specifications,
        p.ingredients,
        p.price_estimates,
        p.similar_products
    FROM scan_history s
    JOIN products p ON s.product_id = p.id
    ORDER BY s.scanned_at DESC
    LIMIT %s
    """
    
    cursor.execute(query, (limit,))
    rows = cursor.fetchall()
    
    results = []
    for r in rows:
        results.append(_format_row(r))
        
    cursor.close()
    conn.close()
    return results

def get_history_by_id(scan_id):
    """Retrieves a single scan record with full product details."""
    conn, engine = get_db()
    cursor = conn.cursor()
    placeholder = "%s" if engine == "mysql" else "?"
    
    query = f"""
    SELECT 
        s.id AS scan_id,
        s.confidence,
        s.image_path,
        s.scanned_at,
        p.id AS product_id,
        p.product_name,
        p.brand,
        p.category,
        p.product_type,
        p.package_size,
        p.description,
        p.barcode,
        p.specifications,
        p.ingredients,
        p.price_estimates,
        p.similar_products
    FROM scan_history s
    JOIN products p ON s.product_id = p.id
    WHERE s.id = {placeholder}
    """
    cursor.execute(query, (scan_id,))
    row = cursor.fetchone()
    cursor.close()
    conn.close()
    
    return _format_row(row) if row else None

def delete_history_by_id(scan_id):
    """Deletes a single scan history record."""
    conn, engine = get_db()
    cursor = conn.cursor()
    placeholder = "%s" if engine == "mysql" else "?"
    
    cursor.execute(f"DELETE FROM scan_history WHERE id = {placeholder}", (scan_id,))
    conn.commit()
    deleted = cursor.rowcount > 0
    cursor.close()
    conn.close()
    return deleted

def clear_all_history():
    """Clears all scan history entries."""
    conn, engine = get_db()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM scan_history")
    conn.commit()
    cursor.close()
    conn.close()
    return True

def get_product_by_barcode(barcode):
    """Finds product by barcode in local database."""
    conn, engine = get_db()
    cursor = conn.cursor()
    placeholder = "%s" if engine == "mysql" else "?"
    
    query = f"""
    SELECT 
        NULL AS scan_id,
        'high' AS confidence,
        NULL AS image_path,
        created_at AS scanned_at,
        id AS product_id,
        product_name,
        brand,
        category,
        product_type,
        package_size,
        description,
        barcode,
        specifications,
        ingredients,
        price_estimates,
        similar_products
    FROM products
    WHERE barcode = {placeholder}
    LIMIT 1
    """
    cursor.execute(query, (barcode,))
    row = cursor.fetchone()
    cursor.close()
    conn.close()
    return _format_row(row) if row else None

def _format_row(row):
    if not row:
        return None
    # row index mapping
    # 0: scan_id, 1: confidence, 2: image_path, 3: scanned_at, 4: product_id, 5: product_name
    # 6: brand, 7: category, 8: product_type, 9: package_size, 10: description, 11: barcode
    # 12: specifications, 13: ingredients, 14: price_estimates, 15: similar_products
    
    def parse_json_safely(val, default):
        if not val:
            return default
        if isinstance(val, (dict, list)):
            return val
        try:
            return json.loads(val)
        except Exception:
            return default

    return {
        "id": row[0],
        "scan_id": row[0],
        "confidence": row[1] or "high",
        "image_path": row[2],
        "scanned_at": str(row[3]) if row[3] else None,
        "product": {
            "id": row[4],
            "name": row[5],
            "brand": row[6] or "Unknown Brand",
            "category": row[7] or "General",
            "product_type": row[8] or "Packaged Goods",
            "package_size": row[9] or "Standard",
            "description": row[10] or "",
            "barcode": row[11],
            "specifications": parse_json_safely(row[12], {}),
            "ingredients": row[13] or "",
            "price_estimates": parse_json_safely(row[14], []),
            "similar_products": parse_json_safely(row[15], [])
        }
    }
