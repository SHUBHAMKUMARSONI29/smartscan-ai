
import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Camera, Upload, Barcode, RefreshCw, Sparkles, AlertCircle,
  CheckCircle2, X
} from 'lucide-react';
import api from '../services/api';
import confetti from 'canvas-confetti';
import { Html5Qrcode } from 'html5-qrcode';

export default function Scanner() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState(
    searchParams.get('mode') || 'camera'
  );

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanStep, setScanStep] = useState(1);
  const [errorMessage, setErrorMessage] = useState('');

  const [facingMode, setFacingMode] = useState('environment');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');

  const [barcodeInput, setBarcodeInput] = useState('');
  const [isBarcodeScanning, setIsBarcodeScanning] = useState(false);
  const [barcodeCameraActive, setBarcodeCameraActive] = useState(false);

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);
  const html5QrCodeRef = useRef(null);
  const stepIntervalRef = useRef(null);

  useEffect(() => {
    const mode = searchParams.get('mode');

    if (['camera', 'upload', 'barcode'].includes(mode)) {
      setActiveTab(mode);
    }
  }, [searchParams]);

  useEffect(() => {
    if (activeTab === 'camera') {
      startCamera();
    } else {
      stopCamera();
    }

    if (activeTab === 'barcode') {
      const timer = setTimeout(() => {
        initBarcodeScanner();
      }, 400);

      return () => {
        clearTimeout(timer);
        stopBarcodeScanner();
        stopCamera();
      };
    } else {
      stopBarcodeScanner();
    }

    return () => {
      stopCamera();
      stopBarcodeScanner();
    };
  }, [activeTab, facingMode]);

  useEffect(() => {
    return () => {
      if (stepIntervalRef.current) {
        clearInterval(stepIntervalRef.current);
      }

      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }

      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, []);

  const startCamera = async () => {
    stopCamera();
    setCameraError('');

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Camera requires HTTPS or localhost.');
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode,
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setCameraActive(true);
      }
    } catch (err) {
      console.error('Camera error:', err);
      setCameraError(
        'Camera unavailable or permission denied. Please upload an image instead.'
      );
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

  const stopBarcodeScanner = async () => {
    const scanner = html5QrCodeRef.current;

    if (scanner) {
      try {
        if (scanner.isScanning) {
          await scanner.stop();
        }

        scanner.clear();
      } catch (err) {
        console.warn('Barcode scanner stop:', err);
      }

      html5QrCodeRef.current = null;
    }

    setBarcodeCameraActive(false);
  };

  const setSelectedImage = (file) => {
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrorMessage('Please select a valid image file.');
      return;
    }

    if (file.size > 16 * 1024 * 1024) {
      setErrorMessage('Image size must be less than 16 MB.');
      return;
    }

    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setErrorMessage('');
    stopCamera();
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];

    if (file) {
      setSelectedImage(file);
    }

    e.target.value = '';
  };

  const openFilePicker = () => {
    fileInputRef.current?.click();
  };

  const handleDrop = (e) => {
    e.preventDefault();

    const file = e.dataTransfer.files?.[0];

    if (file) {
      setSelectedImage(file);
    }
  };

  const capturePhoto = () => {
    if (!videoRef.current || !cameraActive) return;

    const video = videoRef.current;
    const canvas = document.createElement('canvas');

    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;

    const ctx = canvas.getContext('2d');

    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(blob => {
      if (blob) {
        const file = new File(
          [blob],
          `product_${Date.now()}.jpg`,
          { type: 'image/jpeg' }
        );

        setSelectedImage(file);
      }
    }, 'image/jpeg', 0.92);
  };

  const resetImage = () => {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    setImageFile(null);
    setImagePreview(null);
    setErrorMessage('');

    if (activeTab === 'camera') {
      startCamera();
    }
  };

  const handleScanProduct = async () => {
    if (!imageFile) {
      setErrorMessage('Please select or capture an image first.');
      return;
    }

    setIsScanning(true);
    setErrorMessage('');
    setScanStep(1);

    if (stepIntervalRef.current) {
      clearInterval(stepIntervalRef.current);
    }

    stepIntervalRef.current = setInterval(() => {
      setScanStep(prev => Math.min(prev + 1, 3));
    }, 1500);

    const formData = new FormData();
    formData.append('image', imageFile);

    try {
      const response = await api.post('/api/scan', formData);

      const data = response.data;

      if (data.success && data.product) {
        sessionStorage.setItem(
          'current_product',
          JSON.stringify({
            scan_id: data.scan_id,
            product: data.product,
            image_url: data.image_url,
            confidence: data.confidence,
            ai_source: data.ai_source,
            notice: data.notice
          })
        );

        confetti({
          particleCount: 60,
          spread: 70,
          origin: { y: 0.6 }
        });

        navigate(`/product/${data.scan_id || 'latest'}`);
      } else {
        setErrorMessage(
          data.error ||
          'Product could not be identified. Try another image.'
        );
      }
    } catch (err) {
      console.error('Scan API error:', err);

      setErrorMessage(
        err.response?.data?.error ||
        err.response?.data?.message ||
        'Failed to process image. Please check your backend connection.'
      );
    } finally {
      if (stepIntervalRef.current) {
        clearInterval(stepIntervalRef.current);
        stepIntervalRef.current = null;
      }

      setIsScanning(false);
    }
  };

  const initBarcodeScanner = async () => {
    const regionId = 'barcode-scanner-region';

    if (!document.getElementById(regionId)) return;

    try {
      const scanner = new Html5Qrcode(regionId);
      html5QrCodeRef.current = scanner;

      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 180 } },
        (decodedText) => handleBarcodeSuccess(decodedText),
        () => {}
      );

      setBarcodeCameraActive(true);
    } catch (err) {
      console.warn('Barcode camera error:', err);
      setBarcodeCameraActive(false);
    }
  };

  const handleBarcodeSuccess = async (code) => {
    setBarcodeInput(code);
    await stopBarcodeScanner();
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
      const response = await api.post('/api/barcode', {
        barcode: code
      });

      const data = response.data;

      if (data.success && data.product) {
        sessionStorage.setItem(
          'current_product',
          JSON.stringify({
            scan_id: data.scan_id,
            product: data.product,
            confidence: data.confidence,
            ai_source: data.source || 'Barcode Lookup Database'
          })
        );

        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.6 }
        });

        navigate(`/product/${data.scan_id || 'barcode'}`);
      } else {
        setErrorMessage(
          data.message || `Barcode '${code}' not found.`
        );
      }
    } catch (err) {
      console.error('Barcode API error:', err);

      setErrorMessage(
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Barcode lookup failed. Please try again.'
      );
    } finally {
      setIsBarcodeScanning(false);
    }
  };

  return (
    <div className="container main-content" style={{ maxWidth: '900px' }}>

      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2.2rem', marginBottom: '8px' }}>
          AI Product <span className="gradient-text">Scanner</span>
        </h1>

        <p style={{ color: 'var(--text-muted)' }}>
          Snap a photo, upload an image, or scan a barcode.
        </p>
      </div>

      <div style={{
        display: 'flex',
        justifyContent: 'center',
        gap: '8px',
        flexWrap: 'wrap',
        marginBottom: '28px'
      }}>
        {[
          ['camera', Camera, 'Camera'],
          ['upload', Upload, 'Upload Image'],
          ['barcode', Barcode, 'Barcode']
        ].map(([tab, Icon, label]) => (
          <button
            key={tab}
            type="button"
            onClick={() => {
              setActiveTab(tab);
              setErrorMessage('');
            }}
            className={activeTab === tab ? 'btn-primary' : 'btn-secondary'}
            style={{ padding: '12px 16px' }}
          >
            <Icon size={18} /> {label}
          </button>
        ))}
      </div>

      {errorMessage && (
        <div style={{
          padding: '14px',
          borderRadius: '12px',
          background: 'rgba(244,63,94,0.12)',
          color: '#fda4af',
          display: 'flex',
          gap: '10px',
          alignItems: 'center',
          marginBottom: '20px'
        }}>
          <AlertCircle size={20} />
          <span style={{ flex: 1 }}>{errorMessage}</span>

          <button
            type="button"
            onClick={() => setErrorMessage('')}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* CAMERA TAB */}
      {activeTab === 'camera' && (
        <div className="glass-panel" style={{
          padding: '24px',
          textAlign: 'center'
        }}>
          {!imagePreview ? (
            <>
              <div style={{
                height: '380px',
                background: '#040711',
                borderRadius: '16px',
                overflow: 'hidden',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center'
              }}>
                {cameraActive ? (
                  <video
                    ref={videoRef}
                    playsInline
                    muted
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover'
                    }}
                  />
                ) : (
                  <div style={{ padding: '20px' }}>
                    <Camera size={48} />
                    <p>{cameraError || 'Activating camera...'}</p>

                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={startCamera}
                    >
                      <RefreshCw size={16} /> Try Again
                    </button>
                  </div>
                )}
              </div>

              <div style={{
                display: 'flex',
                gap: '12px',
                justifyContent: 'center',
                flexWrap: 'wrap',
                marginTop: '20px'
              }}>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={toggleCameraFacing}
                >
                  <RefreshCw size={18} /> Flip
                </button>

                <button
                  type="button"
                  className="btn-primary"
                  onClick={capturePhoto}
                  disabled={!cameraActive}
                >
                  <Camera size={18} /> Snap Product
                </button>

                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setActiveTab('upload')}
                >
                  <Upload size={18} /> Upload Instead
                </button>
              </div>
            </>
          ) : (
            <ImagePreview
              imagePreview={imagePreview}
              resetImage={resetImage}
              handleScanProduct={handleScanProduct}
              isScanning={isScanning}
            />
          )}
        </div>
      )}

      {/* UPLOAD TAB */}
      {activeTab === 'upload' && (
        <div className="glass-panel" style={{ padding: '30px' }}>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            style={{ display: 'none' }}
          />

          {!imagePreview ? (
            <div
              onDrop={handleDrop}
              onDragOver={(e) => e.preventDefault()}
              onClick={openFilePicker}
              style={{
                border: '2px dashed rgba(56,189,248,0.6)',
                borderRadius: '16px',
                padding: '50px 20px',
                textAlign: 'center',
                cursor: 'pointer'
              }}
            >
              <Upload size={50} />

              <h3>Upload Product Image</h3>

              <p>
                Drag & Drop your image here
              </p>

              <p style={{ color: 'var(--text-muted)' }}>
                Supports JPG, PNG, WEBP up to 16 MB
              </p>

              <button
                type="button"
                className="btn-primary"
                onClick={(e) => {
                  e.stopPropagation();
                  openFilePicker();
                }}
              >
                <Upload size={18} /> Browse Files
              </button>
            </div>
          ) : (
            <ImagePreview
              imagePreview={imagePreview}
              resetImage={resetImage}
              handleScanProduct={handleScanProduct}
              isScanning={isScanning}
            />
          )}
        </div>
      )}

      {/* BARCODE TAB */}
      {activeTab === 'barcode' && (
        <div className="glass-panel" style={{ padding: '30px' }}>
          <h3 style={{ textAlign: 'center' }}>
            Barcode Scanner
          </h3>

          <p style={{ textAlign: 'center' }}>
            Scan a product barcode or enter the number manually.
          </p>

          <div
            id="barcode-scanner-region"
            style={{
              maxWidth: '480px',
              margin: '20px auto',
              minHeight: '260px'
            }}
          />

          <p style={{ textAlign: 'center' }}>
            {barcodeCameraActive
              ? 'Camera scanner active'
              : 'Enter barcode below if camera is unavailable.'}
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitBarcodeLookup();
            }}
            style={{
              display: 'flex',
              gap: '10px',
              flexWrap: 'wrap'
            }}
          >
            <input
              value={barcodeInput}
              onChange={(e) => setBarcodeInput(e.target.value)}
              placeholder="Enter barcode number"
              style={{
                flex: 1,
                minWidth: '180px',
                padding: '12px'
              }}
            />

            <button
              type="submit"
              className="btn-primary"
              disabled={isBarcodeScanning}
            >
              {isBarcodeScanning ? 'Searching...' : 'Search'}
            </button>
          </form>
        </div>
      )}

      {/* SCANNING OVERLAY */}
      {isScanning && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(7,10,18,0.9)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }}>
          <div className="glass-panel" style={{
            padding: '40px',
            textAlign: 'center',
            maxWidth: '420px'
          }}>
            <div className="spin-animation">
              <Sparkles size={48} />
            </div>

            <h3>Analyzing Product...</h3>

            <p>
              {scanStep === 1 && 'Preprocessing image...'}
              {scanStep === 2 && 'Running Gemini AI recognition...'}
              {scanStep === 3 && 'Extracting product details...'}
            </p>

            <CheckCircle2 size={20} />

            <p>Please wait while the image is processed.</p>
          </div>
        </div>
      )}
    </div>
  );
}

function ImagePreview({
  imagePreview,
  resetImage,
  handleScanProduct,
  isScanning
}) {
  return (
    <div style={{ textAlign: 'center' }}>
      <img
        src={imagePreview}
        alt="Product preview"
        style={{
          maxWidth: '100%',
          maxHeight: '400px',
          objectFit: 'contain',
          borderRadius: '12px'
        }}
      />

      <div style={{
        display: 'flex',
        gap: '12px',
        justifyContent: 'center',
        flexWrap: 'wrap',
        marginTop: '20px'
      }}>
        <button
          type="button"
          className="btn-secondary"
          onClick={resetImage}
          disabled={isScanning}
        >
          Choose Different Image
        </button>

        <button
          type="button"
          className="btn-primary"
          onClick={handleScanProduct}
          disabled={isScanning}
        >
          <Sparkles size={18} /> Scan Product with Gemini
        </button>
      </div>
    </div>
  );
}
