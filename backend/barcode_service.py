import logging
import requests
from database import get_product_by_barcode

logger = logging.getLogger("smartscan.barcode")
logger.setLevel(logging.INFO)

def lookup_barcode(barcode_number):
    """
    Looks up a barcode in the local database first, then queries OpenFoodFacts public product API.
    """
    clean_code = str(barcode_number).strip()
    if not clean_code:
        return {
            "success": False,
            "message": "Invalid barcode number provided."
        }

    # 1. Search local database
    local_match = get_product_by_barcode(clean_code)
    if local_match and local_match.get("product"):
        logger.info(f"Barcode {clean_code} found in local catalog.")
        return {
            "success": True,
            "source": "Local Catalog Database",
            "product": local_match["product"]
        }

    # 2. Query OpenFoodFacts trusted public API
    logger.info(f"Querying OpenFoodFacts API for barcode {clean_code}...")
    try:
        url = f"https://world.openfoodfacts.org/api/v2/product/{clean_code}.json"
        headers = {"User-Agent": "SmartScanAI - EducationProject/1.0 (contact@smartscan.ai)"}
        resp = requests.get(url, headers=headers, timeout=5)
        
        if resp.status_code == 200:
            data = resp.json()
            if data.get("status") == 1 and "product" in data:
                raw_prod = data["product"]
                
                name = raw_prod.get("product_name") or raw_prod.get("generic_name") or f"Product #{clean_code}"
                brand = raw_prod.get("brands") or "Identified Brand"
                cat = raw_prod.get("categories") or "Packaged Goods"
                # Keep first category if comma separated
                if "," in cat:
                    cat = cat.split(",")[0].strip()
                    
                quantity = raw_prod.get("quantity") or raw_prod.get("package_size") or "Standard Size"
                ingredients = raw_prod.get("ingredients_text") or "Not registered in public packaging manifest"
                
                specs = {}
                if "nutriments" in raw_prod:
                    nuts = raw_prod["nutriments"]
                    if "energy-kcal" in nuts:
                        specs["Energy"] = f"{nuts['energy-kcal']} kcal"
                    if "fat" in nuts:
                        specs["Fat"] = f"{nuts['fat']} g"
                    if "proteins" in nuts:
                        specs["Proteins"] = f"{nuts['proteins']} g"
                    if "sugars" in nuts:
                        specs["Sugars"] = f"{nuts['sugars']} g"

                q = f"{brand} {name}".replace(" ", "+")
                prices = [
                    {"store": "Amazon", "price": "Check Store", "link": f"https://www.amazon.com/s?k={q}", "verified": False, "updated": "Live estimate"},
                    {"store": "Walmart", "price": "Check Store", "link": f"https://www.walmart.com/search?q={q}", "verified": False, "updated": "Live estimate"}
                ]

                product_info = {
                    "name": name,
                    "brand": brand,
                    "category": cat,
                    "product_type": "Packaged Consumer Product",
                    "package_size": quantity,
                    "description": f"Verified product cataloged under barcode {clean_code}. Identified as {name} manufactured by {brand}.",
                    "barcode": clean_code,
                    "specifications": specs,
                    "ingredients": ingredients,
                    "price_estimates": prices,
                    "similar_products": [
                        {"name": f"Alternative {cat} Item", "brand": "Standard Market", "category": cat, "match": "88%"}
                    ]
                }

                return {
                    "success": True,
                    "source": "OpenFoodFacts Global Database",
                    "product": product_info
                }
    except Exception as e:
        logger.warning(f"Public barcode lookup error: {e}")

    # 3. Not found in local or external APIs
    return {
        "success": False,
        "message": f"Barcode '{clean_code}' was not found in local or international product databases. You can scan its front label via the AI Product Scanner to analyze it visually."
    }
