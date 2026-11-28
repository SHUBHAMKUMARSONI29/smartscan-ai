# SmartScan AI – AI-Powered Product Recognition System
> **Tagline:** *Scan Anything. Know Everything.*

A modern, full-stack, multimodal artificial intelligence web application designed for instant retail product recognition, barcode decoding, nutritional/specifications verification, multi-store price intelligence, and multilingual voice assistance.

---

## 🌟 Key Capabilities & Features

### 1. 📷 Multimodal AI Vision Product Scanner
- **Live Camera Capture:** Stream video from device cameras (rear & front cameras supported with 1-click toggle) with interactive target reticles and real-time laser scanning animations.
- **Image File Upload:** Drag-and-drop or file browser upload for PNG, JPG, JPEG, and WEBP formats up to 16MB.
- **Real-Time Visual Processing:** Multi-stage animated feedback while the neural network parses package typography, logos, and geometry.
- **Anti-Hallucination Engine:** Strict visual prompt heuristics ensure the AI distinguishes between confirmed on-pack text and estimations, explicitly tagging uncertain predictions.

### 2. 🔍 Dual-Engine Barcode Scanner
- **Camera-Based Live Scanning:** Real-time barcode video detection.
- **Dual Registry Query:** Searches local MySQL catalog records first, then seamlessly queries trusted global registries (**OpenFoodFacts**) to identify authentic international barcodes.
- **Instant Sample Testing:** Pre-loaded one-click sample buttons for Lay's, Coca-Cola, and CeraVe.

### 3. 🔊 Multilingual Voice Assistant
- **Text-to-Speech Accessibility:** Reads product name, brand, category, and full packaging descriptions aloud.
- **Dual Language Support:** Full native support for **English** and **Hindi (हिंदी)** speech synthesis.
- **Audio Controls:** Interactive Play, Pause, Resume, Stop buttons, speech speed selector (0.8x, 1.0x, 1.2x), and responsive visual sound waveform animations.

### 4. 🛒 Smart Shopping & Price Intelligence
- **Multi-Store Price Comparison:** Real-time price ranges across major e-commerce platforms (Amazon, Walmart, Target, Blinkit).
- **Verification Badges:** Distinguishes verified catalog prices from real-time estimates with source attribution.
- **Competitor & Substitute Recommendations:** Intelligent product cards showing similarity match percentages.

### 5. 🗄️ Relational Scan History (MySQL + SQLite Fallback)
- **Persistent Scan Logs:** Records timestamp, uploaded image path, recognition confidence, and structured product attributes.
- **Search & Category Filtering:** Instant search by product name, brand, category, or barcode.
- **Export & Management:** 1-click JSON history export, individual scan deletion, and complete history wipe.

---

## 🏗️ System Architecture

```
┌────────────────────────────────────────────────────────┐
│                   React 18 + Vite                      │
│   (HTML5 Camera, Barcode Reader, Web Speech API)       │
└───────────────────────────┬────────────────────────────┘
                            │  HTTP REST / JSON / FormData
                            ▼
┌────────────────────────────────────────────────────────┐
│                 Python Flask Backend                   │
│   • /api/scan       • /api/barcode   • /api/history    │
│   • /api/health     • /api/contact   • /uploads        │
└─────────────┬───────────────────────────┬──────────────┘
              │                           │
              ▼                           ▼
┌───────────────────────────┐   ┌────────────────────────┐
│   Google Gemini 2.5 AI    │   │  Relational Database   │
│   (Official Gen AI SDK)   │   │  • MySQL (smartscan_db)│
│  Multimodal Vision Model  │   │  • SQLite (Fallback)   │
└───────────────────────────┘   └────────────────────────┘
```

---

## 💻 Tech Stack

### Frontend
- **Framework:** React.js 18 with Vite
- **Routing:** React Router DOM v7
- **Icons:** Lucide React
- **HTTP Client:** Axios
- **Camera / Barcode:** HTML5 MediaDevices API & Html5Qrcode
- **Voice Engine:** Web Speech Synthesis API
- **Design:** Modern CSS3 Glassmorphism, Responsive Grid, Custom Animations

### Backend
- **Framework:** Python Flask (REST API)
- **CORS Support:** Flask-CORS
- **Environment Management:** python-dotenv
- **Image Preprocessing:** Pillow (PIL)
- **HTTP Engine:** Requests

### Artificial Intelligence
- **SDK:** Official Google Gen AI SDK (`google-genai`)
- **Model:** `gemini-2.5-flash` (or user configured Gemini multimodal model)
- **Heuristics:** Strict structured JSON extraction with anti-hallucination validation

### Database
- **Primary:** MySQL 8.0 with `mysql-connector-python`
- **Fallback:** SQLite 3 zero-configuration fallback (activates automatically if MySQL is offline)
- **Tables:** `users`, `products`, `scan_history` with foreign key integrity

---

## 📁 Project Directory Structure

```
smartscan-ai/
├── backend/
│   ├── app.py                # Main Flask REST API & routes
│   ├── config.py             # Configuration & environment loader
│   ├── database.py           # MySQL & SQLite dual-engine abstraction
│   ├── gemini_service.py     # Official Google Gen AI multimodal integration
│   ├── barcode_service.py    # Local DB & OpenFoodFacts barcode lookup
│   ├── test_system.py        # Automated test suite (6 end-to-end tests)
│   ├── requirements.txt      # Python dependencies
│   ├── .env.example          # Environment template
│   ├── .env                  # Server environment file
│   └── uploads/              # Storage directory for uploaded images
├── database/
│   ├── schema.sql            # Full MySQL database schema & sample seeds
│   └── init_mysql.py         # 1-click Python script to initialize MySQL
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx    # Sticky navigation with live backend status
│   │   │   ├── Footer.jsx    # Footer with credits & tech badges
│   │   │   └── VoiceAssistant.jsx # Multilingual TTS player (EN/HI)
│   │   ├── pages/
│   │   │   ├── Home.jsx      # Hero, features, how it works, stats
│   │   │   ├── Scanner.jsx   # Camera, upload, barcode scanner & animations
│   │   │   ├── ProductResult.jsx # Complete breakdown, specs, prices
│   │   │   ├── History.jsx   # Searchable, filterable scan archive
│   │   │   ├── About.jsx     # System architecture, tech stack & team
│   │   │   └── Contact.jsx   # Feedback form with star rating & FAQs
│   │   ├── App.jsx           # Client-side router configuration
│   │   ├── main.jsx          # React DOM entry point
│   │   └── index.css         # Modern glassmorphism stylesheet
│   ├── index.html            # HTML shell with Google Fonts
│   ├── package.json          # Node dependencies & scripts
│   └── vite.config.js        # Vite config with API proxy
├── start_all.bat             # 1-click launcher for Windows (Backend + Frontend)
├── start_backend.bat         # Start Flask server on port 5000
├── start_frontend.bat        # Start Vite dev server on port 5173
└── README.md                 # Complete documentation
```

---

## 🚀 Quickstart & Installation

### Prerequisites
- **Node.js** (v18 or higher)
- **Python** (v3.10, 3.11, or 3.12)
- **MySQL Server** (Optional: SQLite fallback runs automatically if MySQL is not active)

---

### Step 1: Backend Setup

1. Open a terminal and navigate to the `backend/` directory:
   ```bash
   cd smartscan-ai/backend
   ```

2. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```

3. Configure your Environment Variables:
   Open `backend/.env` (or copy from `.env.example`):
   ```env
   PORT=5000
   SECRET_KEY=smartscan_super_secret_jwt_key_2026

   # Google Gemini API Key (Get a free key at https://aistudio.google.com/)
   GEMINI_API_KEY=your_gemini_api_key_here
   GEMINI_MODEL=gemini-2.5-flash

   # MySQL Configuration (Default local setup)
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=smartscan_db
   ```

4. *(Optional)* If using MySQL, initialize the database tables:
   ```bash
   cd ../database
   python init_mysql.py
   cd ../backend
   ```

5. Run the Backend Automated Test Suite:
   ```bash
   python test_system.py
   ```

6. Start the Flask Backend Server:
   ```bash
   python app.py
   ```
   *The server starts at `http://localhost:5000` with the health endpoint at `http://localhost:5000/api/health`.*

---

### Step 2: Frontend Setup

1. Open a second terminal and navigate to the `frontend/` directory:
   ```bash
   cd smartscan-ai/frontend
   ```

2. Install Node dependencies:
   ```bash
   npm install
   ```

3. Start the Vite React development server:
   ```bash
   npm run dev
   ```
   *The app is available at `http://localhost:5173`.*

---

### Step 3: Windows 1-Click Launch
On Windows machines, simply double-click `start_all.bat` in the project root directory. It will automatically launch the Flask API, the Vite React server, and open your browser to `http://localhost:5173`.

---

## 📡 REST API Reference

| Endpoint | Method | Parameters / Body | Description |
|---|---|---|---|
| `/api/health` | `GET` | None | Returns backend status, active database engine (`mysql` or `sqlite`), and Gemini configuration status. |
| `/api/scan` | `POST` | `multipart/form-data` with `image` file | Uploads product image, invokes Gemini Vision AI, validates confidence, and saves to database. |
| `/api/barcode` | `POST` | `{"barcode": "8901491101837"}` | Queries local catalog and OpenFoodFacts registry for product information. |
| `/api/history` | `GET` | `limit` (default: 50) | Retrieves previous scan records ordered by scan timestamp. |
| `/api/history/<id>` | `GET` | URL param `id` | Retrieves full product breakdown for a specific scan. |
| `/api/history/<id>` | `DELETE` | URL param `id` | Deletes a single scan history record. |
| `/api/history` | `DELETE` | None | Clears all scan history entries from the database. |
| `/api/contact` | `POST` | `{"name", "email", "message", "rating"}` | Submits user feedback. |
| `/uploads/<filename>` | `GET` | Filename | Serves uploaded product scan images. |

---

## 🗃️ Database Schema (`smartscan_db`)

```sql
-- 1. Users Table
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Products Table
CREATE TABLE products (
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
);

-- 3. Scan History Table
CREATE TABLE scan_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL,
    product_id INT NOT NULL,
    image_path VARCHAR(255) NULL,
    confidence VARCHAR(50) DEFAULT 'high',
    scanned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);
```

---

## 🔒 Security Best Practices Implemented

1. **Environment Key Isolation:** `GEMINI_API_KEY` and database credentials are stored solely in `backend/.env`. React frontend never has access to secret tokens.
2. **File Upload Security:** File extensions are strictly whitelisted (`.png`, `.jpg`, `.jpeg`, `.webp`), filenames are sanitized via `werkzeug.utils.secure_filename`, and upload payload sizes are capped at 16MB.
3. **SQL Injection Prevention:** All SQL interactions execute parameterized bindings (`%s` for MySQL, `?` for SQLite).
4. **CORS Governance:** Strict CORS policies ensure only authorized frontend origins can interact with backend endpoints.

---

## 🎓 Academic & Hackathon Presentation Guide

When showcasing SmartScan AI for a college project evaluation or technical hackathon:

1. **Live Camera Demonstration:** Open `/scanner`, allow camera permissions, point the webcam or phone camera at any packaging (e.g. snack packet, soft drink can, moisturizer bottle), and snap a photo.
2. **Live AI Output Walkthrough:** Point out the extracted brand, category, volume, visible specifications table, and verified ingredients.
3. **Voice Assistant Demo:** Click "Listen" in the voice assistant card. Switch between **English** and **Hindi (हिंदी)** to demonstrate multilingual accessibility.
4. **Dual-Engine Barcode Demo:** Click the "Barcode" tab on the scanner page, click one of the quick sample barcodes (e.g., *Lay's Chips* or *Coca-Cola*), and show the instant cross-database resolution.
5. **Database Resilience:** Show `/history` to demonstrate database persistence. Explain how the app works with both MySQL and zero-configuration SQLite fallback.

---

## 📄 License
This project is open-source and developed for educational, evaluation, and hackathon demonstration purposes.
