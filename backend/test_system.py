import io
from PIL import Image, ImageDraw, ImageFont
from app import app

def test_full_flow():
    client = app.test_client()
    print("\n--- 1. Testing Health Endpoint ---")
    res = client.get('/api/health')
    print("Health Status:", res.status_code, res.get_json())
    assert res.status_code == 200

    print("\n--- 2. Testing Barcode Lookup ---")
    res = client.post('/api/barcode', json={'barcode': '8901491101837'})
    print("Barcode Status:", res.status_code)
    data = res.get_json()
    print("Product Name:", data.get('product', {}).get('name'))
    assert res.status_code == 200
    assert data['success'] is True

    print("\n--- 3. Testing Product Image Scan ---")
    # Create a synthetic retail product image
    img = Image.new('RGB', (400, 400), color=(14, 23, 42))
    d = ImageDraw.Draw(img)
    d.rectangle([50, 50, 350, 350], outline=(56, 189, 248), width=3)
    d.text((100, 180), "Coca-Cola 330ml Can", fill=(255, 255, 255))
    
    img_byte_arr = io.BytesIO()
    img.save(img_byte_arr, format='JPEG')
    img_byte_arr.seek(0)

    scan_res = client.post('/api/scan', data={
        'image': (img_byte_arr, 'test_coke_can.jpg')
    }, content_type='multipart/form-data')
    print("Scan Status:", scan_res.status_code)
    scan_data = scan_res.get_json()
    print("Identified Product:", scan_data.get('product', {}).get('name'))
    print("Confidence:", scan_data.get('confidence'))
    print("Scan ID:", scan_data.get('scan_id'))
    assert scan_res.status_code == 200
    assert scan_data['success'] is True
    scan_id = scan_data['scan_id']

    print("\n--- 4. Testing Scan History Endpoint ---")
    hist_res = client.get('/api/history')
    hist_data = hist_res.get_json()
    print("History Count:", hist_data.get('count'))
    assert hist_res.status_code == 200
    assert hist_data['count'] > 0

    print("\n--- 5. Testing History Detail Endpoint ---")
    detail_res = client.get(f'/api/history/{scan_id}')
    print("Detail Status:", detail_res.status_code)
    assert detail_res.status_code == 200

    print("\n--- 6. Testing Contact / Feedback Endpoint ---")
    contact_res = client.post('/api/contact', json={
        'name': 'Test Judge',
        'email': 'judge@hackathon.org',
        'message': 'SmartScan AI works great!'
    })
    print("Contact Status:", contact_res.status_code, contact_res.get_json())
    assert contact_res.status_code == 200

    print("\n============================================")
    print("ALL TESTS PASSED SUCCESSFULLY! (100% HEALTHY)")
    print("============================================\n")

if __name__ == "__main__":
    test_full_flow()
