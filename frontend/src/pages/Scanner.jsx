import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { 
  Camera, Upload, Barcode, RefreshCw, Sparkles, AlertCircle, 
  CheckCircle2, ArrowRight, Zap, Eye, Image as ImageIcon, X
} from 'lucide-react';
import axios from 'axios';
import confetti from 'canvas-confetti';
import { Html5Qrcode } from 'html5-qrcode';

export default function Scanner() {
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') || 'camera'; // 'camera' | 'upload' | 'barcode'
  
  const [activeTab, setActiveTab] = useState(initialMode);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanStep, setScanStep] = useState(1);
  const [errorMessage, setErrorMessage] = useState('');
  const [facingMode, setFacingMode] = useState('environment'); // 'environment' | 'user'
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  
  // Barcode specific state
  const [barcodeInput, setBarcodeInput] = useState('');
  const [isBarcodeScanning, setIsBarcodeScanning] = useState(false);
  const [barcodeCameraActive, setBarcodeCameraActive] = useState(false);
  
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);
  const html5QrCodeRef = useRef(null);
  const navigate = useNavigate();

  // Switch initial mode when query param changes
  useEffect(() => {
    const mode = searchParams.get('mode');
    if (mode && ['camera', 'upload', 'barcode'].includes(mode)) {
      setActiveTab(mode);
    }
  }, [searchParams]);

  // Handle Camera tab lifecycle
  useEffect(() => {
    if (activeTab === 'camera') {
      startCamera();
    } else {
      stopCamera();
    }

    if (activeTab === 'barcode') {
      // Start barcode camera scanner if selected
      initBarcodeScanner();
    } else {
      stopBarcodeScanner();
    }

    return () => {
      stopCamera();
      stopBarcodeScanner();
    };
  }, [activeTab, facingMode]);

  const startCamera = async () => {
    stopCamera();
    setCameraError('');
    try {
      const constraints = {
        video: {
          facingMode: facingMode,
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setCameraActive(true);
      }
    } catch (err) {
      console.warn('Camera access error:', err);
      setCameraError('Camera access unavailable or permission denied. You can easily upload an image instead.');
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const toggleCameraFacing = () => {
    setFacingMode(prev => (prev === 'environment' ? 'user' : 'environment'));
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], `capture_${Date.now()}.jpg`, { type: 'image/jpeg' });
        setImageFile(file);
        setImagePreview(URL.createObjectURL(file));
        stopCamera();
      }
    }, 'image/jpeg', 0.92);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setErrorMessage('Please select a valid image file (PNG, JPG, WEBP).');
        return;
      }
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setErrorMessage('');
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith('image/')) {
        setImageFile(file);
        setImagePreview(URL.createObjectURL(file));
        setErrorMessage('');
      } else {
        setErrorMessage('Please drop an image file.');
      }
    }
  };

  const handleDragOver = (e) => e.preventDefault();

  const resetImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setErrorMessage('');
    if (activeTab === 'camera') {
      startCamera();
    }
  };

  // Submit AI Product Scan
  const handleScanProduct = async () => {
    if (!imageFile) {
      setErrorMessage('Please capture or select an image first.');
      return;
    }

    setIsScanning(true);
    setErrorMessage('');
    setScanStep(1);

    const stepInterval = setInterval(() => {
      setScanStep(prev => (prev < 3 ? prev + 1 : prev));
    }, 900);

    const formData = new FormData();
    formData.append('image', imageFile);

    try {
      const response = await axios.post('/api/scan', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      clearInterval(stepInterval);
      setIsScanning(false);

      if (response.data.success && response.data.product) {
        // Trigger celebratory confetti
        confetti({
          particleCount: 60,
          spread: 70,
          origin: { y: 0.6 }
        });

        // Store result in sessionStorage for instant retrieval
        sessionStorage.setItem('current_product', JSON.stringify({
          scan_id: response.data.scan_id,
          product: response.data.product,
          image_url: response.data.image_url,
          confidence: response.data.confidence,
          ai_source: response.data.ai_source,
          notice: response.data.notice
        }));

        navigate(`/product/${response.data.scan_id || 'latest'}`);
      } else {
        setErrorMessage(response.data.error || 'Product could not be identified with confidence. Please make sure the product label is clearly visible.');
      }
    } catch (err) {
      clearInterval(stepInterval);
      setIsScanning(false);
      console.error('Scan API error:', err);
      setErrorMessage(err.response?.data?.error || 'Failed to process product scan. Check backend connection.');
    }
  };

  // Barcode Camera Scanner logic
  const initBarcodeScanner = () => {
    const qrRegionId = "barcode-scanner-region";
    setTimeout(() => {
      const regionElem = document.getElementById(qrRegionId);
      if (!regionElem) return;

      try {
        const html5QrCode = new Html5Qrcode(qrRegionId);
        html5QrCodeRef.current = html5QrCode;

        const config = { fps: 10, qrbox: { width: 250, height: 180 } };
        html5QrCode.start(
          { facingMode: "environment" },
          config,
          (decodedText) => {
            handleBarcodeSuccess(decodedText);
          },
          () => {}
        ).then(() => {
          setBarcodeCameraActive(true);
        }).catch((err) => {
          console.warn("Barcode camera init error:", err);
          setBarcodeCameraActive(false);
        });
      } catch (e) {
        console.warn("Html5Qrcode error:", e);
      }
    }, 200);
  };

  const stopBarcodeScanner = () => {
    if (html5QrCodeRef.current && html5QrCodeRef.current.isScanning) {
      html5QrCodeRef.current.stop().then(() => {
        html5QrCodeRef.current.clear();
      }).catch(err => console.warn(err));
    }
    setBarcodeCameraActive(false);
  };

  const handleBarcodeSuccess = (code) => {
    stopBarcodeScanner();
    setBarcodeInput(code);
    submitBarcodeLookup(code);
  };

  const submitBarcodeLookup = async (codeToLookup) => {
    const code = (codeToLookup || barcodeInput).trim();
    if (!code) {
      setErrorMessage('Please enter a barcode number.');
      return;
    }

    setIsBarcodeScanning(true);
    setErrorMessage('');

    try {
      const resp = await axios.post('/api/barcode', { barcode: code });
      setIsBarcodeScanning(false);

      if (resp.data.success && resp.data.product) {
        confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
        sessionStorage.setItem('current_product', JSON.stringify({
          scan_id: resp.data.scan_id,
          product: resp.data.product,
          confidence: resp.data.confidence,
          ai_source: resp.data.source || 'Barcode Lookup Database'
        }));
        navigate(`/product/${resp.data.scan_id || 'barcode'}`);
      } else {
        setErrorMessage(resp.data.message || `Barcode '${code}' not found in databases.`);
      }
    } catch (err) {
      setIsBarcodeScanning(false);
      setErrorMessage(err.response?.data?.message || err.response?.data?.error || `Barcode '${code}' not found in registry.`);
    }
  };

  return (
    <div className="container main-content" style={{ maxWidth: '900px' }}>
      
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2.2rem', marginBottom: '8px' }}>
          AI Product <span className="gradient-text">Scanner</span>
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
          Snap a photo, upload an image, or scan a barcode to extract verified product details.
        </p>
      </div>

      {/* Tabs */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        marginBottom: '28px',
        background: 'rgba(15, 23, 42, 0.6)',
        padding: '6px',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--border-subtle)',
        maxWidth: '520px',
        margin: '0 auto 28px auto'
      }}>
        <button
          onClick={() => { setActiveTab('camera'); resetImage(); }}
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            padding: '10px 16px',
            borderRadius: '10px',
            fontSize: '0.9rem',
            fontWeight: 600,
            background: activeTab === 'camera' ? 'rgba(56, 189, 248, 0.2)' : 'transparent',
            border: activeTab === 'camera' ? '1px solid #38bdf8' : '1px solid transparent',
            color: activeTab === 'camera' ? '#38bdf8' : 'var(--text-muted)',
            transition: 'all 0.2s'
          }}
        >
          <Camera size={18} />
          Camera
        </button>

        <button
          onClick={() => { setActiveTab('upload'); stopCamera(); }}
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            padding: '10px 16px',
            borderRadius: '10px',
            fontSize: '0.9rem',
            fontWeight: 600,
            background: activeTab === 'upload' ? 'rgba(56, 189, 248, 0.2)' : 'transparent',
            border: activeTab === 'upload' ? '1px solid #38bdf8' : '1px solid transparent',
            color: activeTab === 'upload' ? '#38bdf8' : 'var(--text-muted)',
            transition: 'all 0.2s'
          }}
        >
          <Upload size={18} />
          Upload Image
        </button>

        <button
          onClick={() => { setActiveTab('barcode'); stopCamera(); }}
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            padding: '10px 16px',
            borderRadius: '10px',
            fontSize: '0.9rem',
            fontWeight: 600,
            background: activeTab === 'barcode' ? 'rgba(129, 140, 248, 0.2)' : 'transparent',
            border: activeTab === 'barcode' ? '1px solid #818cf8' : '1px solid transparent',
            color: activeTab === 'barcode' ? '#c7d2fe' : 'var(--text-muted)',
            transition: 'all 0.2s'
          }}
        >
          <Barcode size={18} />
          Barcode
        </button>
      </div>

      {/* Error / Alert notification */}
      {errorMessage && (
        <div style={{
          padding: '14px 18px',
          borderRadius: '12px',
          background: 'rgba(244, 63, 94, 0.12)',
          border: '1px solid rgba(244, 63, 94, 0.3)',
          color: '#fda4af',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '20px',
          fontSize: '0.9rem'
        }}>
          <AlertCircle size={20} color="#f43f5e" style={{ flexShrink: 0 }} />
          <span>{errorMessage}</span>
          <button onClick={() => setErrorMessage('')} style={{ marginLeft: 'auto', color: 'inherit' }}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* ===================== TAB 1: CAMERA ===================== */}
      {activeTab === 'camera' && (
        <div className="glass-panel" style={{ padding: '24px', textAlign: 'center' }}>
          {!imagePreview ? (
            <div>
              <div style={{
                position: 'relative',
                width: '100%',
                maxHeight: '440px',
                height: '380px',
                borderRadius: '16px',
                overflow: 'hidden',
                background: '#040711',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid var(--border-subtle)'
              }}>
                {cameraActive ? (
                  <>
                    <video
                      ref={videoRef}
                      playsInline
                      muted
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    {/* Scanner Target Overlay */}
                    <div className="scanner-laser" />
                    <div className="scanner-corner-tl" />
                    <div className="scanner-corner-tr" />
                    <div className="scanner-corner-bl" />
                    <div className="scanner-corner-br" />

                    <div style={{
                      position: 'absolute',
                      top: '16px',
                      background: 'rgba(11, 15, 25, 0.75)',
                      padding: '4px 14px',
                      borderRadius: '20px',
                      fontSize: '0.75rem',
                      color: '#7dd3fc',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}>
                      <Eye size={14} />
                      Align product label in center
                    </div>
                  </>
                ) : (
                  <div style={{ padding: '20px', color: 'var(--text-muted)' }}>
                    <Camera size={48} style={{ margin: '0 auto 12px auto', opacity: 0.5 }} />
                    <p style={{ marginBottom: '16px', fontSize: '0.95rem' }}>
                      {cameraError || 'Activating device camera...'}
                    </p>
                    <button onClick={startCamera} className="btn-secondary" style={{ padding: '8px 18px', fontSize: '0.85rem' }}>
                      <RefreshCw size={14} /> Try Camera Again
                    </button>
                  </div>
                )}
              </div>

              {/* Camera Actions */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '16px',
                marginTop: '20px'
              }}>
                <button
                  onClick={toggleCameraFacing}
                  className="btn-secondary"
                  title="Flip Camera (Front/Back)"
                  style={{ padding: '12px 18px' }}
                >
                  <RefreshCw size={18} />
                  Flip
                </button>

                <button
                  onClick={capturePhoto}
                  className="btn-primary"
                  disabled={!cameraActive}
                  style={{
                    padding: '14px 36px',
                    fontSize: '1rem',
                    opacity: cameraActive ? 1 : 0.5
                  }}
                >
                  <Camera size={20} />
                  Snap Product
                </button>
              </div>
            </div>
          ) : (
            /* Preview of captured photo */
            <div>
              <div style={{ position: 'relative', borderRadius: '16px', overflow: 'hidden', maxHeight: '420px', marginBottom: '20px' }}>
                <img
                  src={imagePreview}
                  alt="Captured Product"
                  style={{ width: '100%', maxHeight: '400px', objectFit: 'contain', background: '#040711', borderRadius: '14px' }}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '14px' }}>
                <button onClick={resetImage} className="btn-secondary" disabled={isScanning}>
                  <RefreshCw size={16} />
                  Retake Photo
                </button>
                <button onClick={handleScanProduct} className="btn-primary" disabled={isScanning}>
                  <Sparkles size={18} />
                  Scan Product with Gemini
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===================== TAB 2: UPLOAD IMAGE ===================== */}
      {activeTab === 'upload' && (
        <div className="glass-panel" style={{ padding: '30px' }}>
          {!imagePreview ? (
            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onClick={() => fileInputRef.current?.click()}
              style={{
                border: '2px dashed rgba(56, 189, 248, 0.4)',
                borderRadius: '16px',
                padding: '50px 20px',
                textAlign: 'center',
                cursor: 'pointer',
                background: 'rgba(56, 189, 248, 0.02)',
                transition: 'all 0.25s ease'
              }}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
              <div style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                background: 'rgba(56, 189, 248, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px auto',
                color: '#38bdf8'
              }}>
                <Upload size={30} />
              </div>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '8px' }}>
                Drag & Drop Product Image Here
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '20px' }}>
                Supports JPG, PNG, WEBP, GIF up to 16MB
              </p>
              <button
                type="button"
                className="btn-secondary"
                style={{ padding: '10px 24px', fontSize: '0.9rem' }}
              >
                Browse Files
              </button>
            </div>
          ) : (
            <div>
              <div style={{ position: 'relative', borderRadius: '16px', overflow: 'hidden', maxHeight: '420px', marginBottom: '20px', textAlign: 'center' }}>
                <img
                  src={imagePreview}
                  alt="Product Preview"
                  style={{ maxWidth: '100%', maxHeight: '400px', objectFit: 'contain', background: '#040711', borderRadius: '14px' }}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '14px' }}>
                <button onClick={resetImage} className="btn-secondary" disabled={isScanning}>
                  <RefreshCw size={16} />
                  Choose Different Image
                </button>
                <button onClick={handleScanProduct} className="btn-primary" disabled={isScanning}>
                  <Sparkles size={18} />
                  Scan Product with Gemini
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===================== TAB 3: BARCODE SCANNER ===================== */}
      {activeTab === 'barcode' && (
        <div className="glass-panel" style={{ padding: '30px' }}>
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '6px' }}>
              Barcode Scanner
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
              Aim your camera at any UPC / EAN product barcode, or manually input the number.
            </p>
          </div>

          {/* Barcode Camera Feed Container */}
          <div style={{
            maxWidth: '480px',
            margin: '0 auto 24px auto',
            borderRadius: '16px',
            overflow: 'hidden',
            background: '#040711',
            border: '1px solid var(--border-subtle)',
            minHeight: '260px'
          }}>
            <div id="barcode-scanner-region" style={{ width: '100%' }}></div>
          </div>

          {/* Manual Input Form */}
          <div style={{ maxWidth: '500px', margin: '0 auto' }}>
            <form onSubmit={(e) => { e.preventDefault(); submitBarcodeLookup(); }} style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
              <input
                type="text"
                placeholder="Enter 12 or 13 digit barcode..."
                value={barcodeInput}
                onChange={(e) => setBarcodeInput(e.target.value)}
                style={{
                  flex: 1,
                  padding: '12px 18px',
                  borderRadius: '10px',
                  background: 'rgba(15, 23, 42, 0.8)',
                  border: '1px solid var(--border-subtle)',
                  color: '#fff',
                  fontSize: '0.95rem',
                  outline: 'none'
                }}
              />
              <button
                type="submit"
                className="btn-primary"
                disabled={isBarcodeScanning}
                style={{ padding: '12px 20px', whiteSpace: 'nowrap' }}
              >
                {isBarcodeScanning ? 'Searching...' : 'Search'}
              </button>
            </form>

            {/* Quick Demo Sample Barcodes */}
            <div>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Test with Sample Verified Barcodes:
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                <button
                  onClick={() => { setBarcodeInput('8901491101837'); submitBarcodeLookup('8901491101837'); }}
                  className="badge badge-verified"
                  style={{ cursor: 'pointer', padding: '6px 12px' }}
                >
                  Lay's Chips (8901491101837)
                </button>
                <button
                  onClick={() => { setBarcodeInput('5449000000996'); submitBarcodeLookup('5449000000996'); }}
                  className="badge badge-verified"
                  style={{ cursor: 'pointer', padding: '6px 12px' }}
                >
                  Coca-Cola (5449000000996)
                </button>
                <button
                  onClick={() => { setBarcodeInput('3337875597180'); submitBarcodeLookup('3337875597180'); }}
                  className="badge badge-verified"
                  style={{ cursor: 'pointer', padding: '6px 12px' }}
                >
                  CeraVe Cleanser (3337875597180)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* AI Processing Overlay Modal */}
      {isScanning && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(7, 10, 18, 0.88)',
          backdropFilter: 'blur(12px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div className="glass-panel" style={{
            padding: '40px',
            maxWidth: '460px',
            width: '90%',
            textAlign: 'center',
            border: '1px solid rgba(56, 189, 248, 0.4)',
            boxShadow: '0 0 35px rgba(56, 189, 248, 0.35)'
          }}>
            {/* Spinning AI Orb */}
            <div style={{
              width: '80px',
              height: '80px',
              margin: '0 auto 24px auto',
              borderRadius: '50%',
              background: 'radial-gradient(circle, #38bdf8 0%, #818cf8 60%, transparent 80%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 30px rgba(56, 189, 248, 0.8)'
            }} className="spin-animation">
              <Sparkles size={36} color="#ffffff" />
            </div>

            <h3 style={{ fontSize: '1.4rem', marginBottom: '12px' }}>
              Analyzing Product...
            </h3>

            {/* Stepped Progress Notes */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', textAlign: 'left', margin: '20px 0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: scanStep >= 1 ? '#38bdf8' : 'var(--text-dim)', fontSize: '0.88rem' }}>
                <CheckCircle2 size={16} color={scanStep >= 1 ? '#38bdf8' : '#475569'} />
                <span>Preprocessing image and optimizing visual contrast</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: scanStep >= 2 ? '#818cf8' : 'var(--text-dim)', fontSize: '0.88rem' }}>
                <CheckCircle2 size={16} color={scanStep >= 2 ? '#818cf8' : '#475569'} />
                <span>Running Gemini AI multimodal recognition</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: scanStep >= 3 ? '#34d399' : 'var(--text-dim)', fontSize: '0.88rem' }}>
                <CheckCircle2 size={16} color={scanStep >= 3 ? '#34d399' : '#475569'} />
                <span>Extracting brand, specs & live price comparisons</span>
              </div>
            </div>

            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Please keep this window open while the neural network processes.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
