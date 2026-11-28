
import os
import uuid

from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from werkzeug.utils import secure_filename

from config import Config
from database import (
    init_db,
    save_scan,
    get_history,
    get_history_by_id,
    delete_history_by_id,
    clear_all_history,
    get_db
)
from gemini_service import analyze_product_image
from barcode_service import lookup_barcode


# ==========================================
# 1. FLASK APPLICATION CONFIGURATION
# ==========================================

app = Flask(__name__)
app.config.from_object(Config)

# Enable CORS for React / Vercel frontend
CORS(
    app,
    resources={
        r"/api/*": {"origins": "*"},
        r"/uploads/*": {"origins": "*"}
    }
)


# ==========================================
# 2. INITIALIZE DATABASE
# ==========================================

with app.app_context():
    init_db()


# ==========================================
# 3. ROOT ROUTE
# ==========================================

@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "success": True,
        "message": "Welcome to SmartScan AI Backend!",
        "status": "online",
        "service": "SmartScan AI REST API",
        "version": "1.0.0",
        "health_check": "/api/health",
        "available_apis": [
            "/api/health",
            "/api/scan",
            "/api/barcode",
            "/api/history",
            "/api/contact"
        ]
    }), 200


# ==========================================
# 4. HELPER FUNCTION
# ==========================================

def allowed_file(filename):
    return (
        "." in filename
        and filename.rsplit(".", 1)[1].lower()
        in Config.ALLOWED_EXTENSIONS
    )


# ==========================================
# 5. HEALTH CHECK
# ==========================================

@app.route("/api/health", methods=["GET"])
def health_check():

    conn, engine = get_db()
    conn.close()

    return jsonify({
        "status": "online",
        "service": "SmartScan AI REST API",
        "version": "1.0.0",
        "database_engine": engine,
        "gemini_configured": bool(
            Config.GEMINI_API_KEY
            and Config.GEMINI_API_KEY.strip() != ""
        ),
        "upload_directory": str(Config.UPLOAD_FOLDER)
    }), 200


# ==========================================
# 6. AI IMAGE SCAN
# ==========================================

@app.route("/api/scan", methods=["POST"])
def scan_product():

    if "image" not in request.files:
        return jsonify({
            "success": False,
            "error": "No image file provided in request."
        }), 400

    file = request.files["image"]

    if file.filename == "":
        return jsonify({
            "success": False,
            "error": "Empty filename."
        }), 400

    if not allowed_file(file.filename):
        return jsonify({
            "success": False,
            "error": (
                "Invalid file format. Allowed formats: "
                + ", ".join(Config.ALLOWED_EXTENSIONS)
            )
        }), 400

    # Generate unique secure filename
    ext = file.filename.rsplit(".", 1)[1].lower()

    unique_filename = (
        f"{uuid.uuid4().hex[:12]}_"
        f"{secure_filename(file.filename)}"
    )

    save_path = os.path.join(
        Config.UPLOAD_FOLDER,
        unique_filename
    )

    file.save(save_path)

    try:

        # Analyze image using Gemini AI
        analysis_result = analyze_product_image(save_path)

        if (
            not analysis_result.get("success")
            or not analysis_result.get("product")
        ):
            return jsonify({
                "success": False,
                "error": analysis_result.get(
                    "error_message",
                    "Could not identify product in image."
                ),
                "confidence": analysis_result.get(
                    "confidence", "low"
                ),
                "image_url": f"/uploads/{unique_filename}"
            }), 200

        product_data = analysis_result["product"]

        confidence = analysis_result.get(
            "confidence", "high"
        )

        product_data["confidence"] = confidence

        # Get optional user ID
        user_id = request.form.get("user_id")

        try:
            user_id = int(user_id) if user_id else None
        except (ValueError, TypeError):
            user_id = None

        # Save scan to database
        db_result = save_scan(
            product_data,
            image_path=f"/uploads/{unique_filename}",
            user_id=user_id
        )

        return jsonify({
            "success": True,
            "scan_id": db_result["scan_id"],
            "product_id": db_result["product_id"],
            "product": product_data,
            "confidence": confidence,
            "image_url": f"/uploads/{unique_filename}",
            "ai_source": analysis_result.get(
                "ai_source", "Google Gemini AI"
            ),
            "notice": analysis_result.get("notice")
        }), 200

    except Exception as e:

        app.logger.exception("Scan processing error")

        return jsonify({
            "success": False,
            "error": f"Internal scan processing error: {str(e)}"
        }), 500


# ==========================================
# 7. BARCODE LOOKUP
# ==========================================

@app.route("/api/barcode", methods=["POST"])
def scan_barcode():

    data = request.get_json(silent=True) or {}

    barcode = data.get("barcode")

    if not barcode:
        return jsonify({
            "success": False,
            "error": "Barcode number is required."
        }), 400

    result = lookup_barcode(barcode)

    if not result.get("success"):
        return jsonify(result), 404

    product_data = result["product"]
    product_data["confidence"] = "high"

    user_id = data.get("user_id")

    try:
        user_id = int(user_id) if user_id else None
    except (ValueError, TypeError):
        user_id = None

    db_result = save_scan(
        product_data,
        image_path=None,
        user_id=user_id
    )

    return jsonify({
        "success": True,
        "scan_id": db_result["scan_id"],
        "source": result.get(
            "source", "Product Database"
        ),
        "product": product_data,
        "confidence": "high"
    }), 200


# ==========================================
# 8. SCAN HISTORY LIST
# ==========================================

@app.route("/api/history", methods=["GET"])
def get_scan_history():

    limit = request.args.get(
        "limit", 50, type=int
    )

    limit = max(1, min(limit, 100))

    history = get_history(limit=limit)

    return jsonify({
        "success": True,
        "count": len(history),
        "history": history
    }), 200


# ==========================================
# 9. SINGLE SCAN HISTORY DETAIL
# ==========================================

@app.route("/api/history/<int:scan_id>", methods=["GET"])
def get_scan_detail(scan_id):

    item = get_history_by_id(scan_id)

    if not item:
        return jsonify({
            "success": False,
            "error": f"Scan with ID {scan_id} not found."
        }), 404

    return jsonify({
        "success": True,
        "scan": item
    }), 200


# ==========================================
# 10. DELETE SINGLE HISTORY ITEM
# ==========================================

@app.route("/api/history/<int:scan_id>", methods=["DELETE"])
def delete_scan(scan_id):

    deleted = delete_history_by_id(scan_id)

    if not deleted:
        return jsonify({
            "success": False,
            "error": f"Scan record {scan_id} not found."
        }), 404

    return jsonify({
        "success": True,
        "message": (
            f"Scan record {scan_id} deleted successfully."
        )
    }), 200


# ==========================================
# 11. CLEAR ALL HISTORY
# ==========================================

@app.route("/api/history", methods=["DELETE"])
def clear_history():

    clear_all_history()

    return jsonify({
        "success": True,
        "message": "All scan history cleared successfully."
    }), 200


# ==========================================
# 12. CONTACT & FEEDBACK API
# ==========================================

@app.route("/api/contact", methods=["POST"])
def submit_contact():

    data = request.get_json(silent=True) or {}

    name = data.get("name")
    email = data.get("email")
    message = data.get("message")

    if not name or not email or not message:
        return jsonify({
            "success": False,
            "error": (
                "Please provide name, email, and message."
            )
        }), 400

    return jsonify({
        "success": True,
        "message": (
            "Thank you for reaching out! "
            "Your feedback has been received."
        )
    }), 200


# ==========================================
# 13. SERVE UPLOADED IMAGES
# ==========================================

@app.route("/uploads/<path:filename>", methods=["GET"])
def serve_upload(filename):

    return send_from_directory(
        Config.UPLOAD_FOLDER,
        filename
    )


# ==========================================
# 14. RUN APPLICATION
# ==========================================

if __name__ == "__main__":

    port = int(os.environ.get("PORT", 5000))

    print("\n==========================================")
    print(" SmartScan AI Backend Server")
    print(f" Running on port: {port}")
    print(f" API: http://localhost:{port}/api/health")
    print("==========================================\n")

    app.run(
        host="0.0.0.0",
        port=port,
        debug=False
    )
