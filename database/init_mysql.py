"""
SmartScan AI - MySQL Database Initialization Script
Initializes smartscan_db, users, products, and scan_history tables with seed data.
"""

import os
import sys
from pathlib import Path
from dotenv import load_dotenv

# Path to backend .env
backend_env = Path(__file__).resolve().parent.parent / "backend" / ".env"
load_dotenv(backend_env)

DB_HOST = os.getenv("DB_HOST", "localhost")
DB_PORT = int(os.getenv("DB_PORT", 3306))
DB_USER = os.getenv("DB_USER", "root")
DB_PASSWORD = os.getenv("DB_PASSWORD", "")
DB_NAME = os.getenv("DB_NAME", "smartscan_db")

schema_file = Path(__file__).resolve().parent / "schema.sql"

def main():
    print("=" * 60)
    print("  SmartScan AI - MySQL Database Setup")
    print("=" * 60)
    print(f"Connecting to MySQL server at {DB_HOST}:{DB_PORT} as '{DB_USER}'...")

    try:
        import mysql.connector
    except ImportError:
        print("Error: 'mysql-connector-python' is not installed.")
        print("Run: pip install mysql-connector-python")
        sys.exit(1)

    try:
        # Connect to MySQL server without selecting DB initially
        conn = mysql.connector.connect(
            host=DB_HOST,
            port=DB_PORT,
            user=DB_USER,
            password=DB_PASSWORD
        )
        cursor = conn.cursor()

        print(f"Reading schema file from {schema_file}...")
        with open(schema_file, "r", encoding="utf-8") as f:
            sql_script = f.read()

        # Split script into individual SQL statements
        statements = sql_script.split(";")
        for stmt in statements:
            cleaned = stmt.strip()
            if cleaned:
                cursor.execute(cleaned)

        conn.commit()
        cursor.close()
        conn.close()

        print("\n [SUCCESS] Database 'smartscan_db' and tables initialized successfully!")
        print(" Sample products seeded.")
        print(" Your SmartScan AI Flask backend will now automatically connect to MySQL.\n")

    except mysql.connector.Error as err:
        print(f"\n [ERROR] MySQL Error: {err}")
        print("Check that:")
        print("  1. MySQL Service is running (e.g., via Services.msc or XAMPP).")
        print("  2. DB_USER and DB_PASSWORD in backend/.env match your MySQL setup.")
        print("  Note: If MySQL is not running, SmartScan AI automatically uses SQLite as a fallback.\n")

if __name__ == "__main__":
    main()
