import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Scan, Camera, Upload, Barcode, Volume2, Sparkles, ArrowRight, 
  CheckCircle, ShieldCheck, Zap, Layers, TrendingUp, Search, Eye
} from 'lucide-react';

export default function Home() {
  const navigate = useNavigate();

  return (
    <div>
      {/* 1. Hero Section */}
      <section style={{
        position: 'relative',
        padding: '70px 0 90px 0',
        overflow: 'hidden',
        textAlign: 'center'
      }}>
        {/* Glow backdrop spheres */}
        <div style={{
          position: 'absolute',
          top: '15%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '600px',
          height: '350px',
          background: 'radial-gradient(circle, rgba(56, 189, 248, 0.18) 0%, rgba(129, 140, 248, 0.08) 50%, transparent 80%)',
          filter: 'blur(50px)',
          pointerEvents: 'none',
          zIndex: 0
        }} />

        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          {/* Top Pill */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 16px',
            borderRadius: '9999px',
            background: 'rgba(56, 189, 248, 0.1)',
            border: '1px solid rgba(56, 189, 248, 0.3)',
            marginBottom: '24px',
            fontSize: '0.85rem',
            color: '#7dd3fc',
            fontWeight: 500
          }}>
            <Sparkles size={16} color="#38bdf8" />
            <span>Next-Generation Multimodal Product Intelligence</span>
          </div>

          {/* Main Title */}
          <h1 style={{
            fontSize: 'clamp(2.5rem, 6vw, 4.2rem)',
            fontWeight: 800,
            lineHeight: 1.15,
            marginBottom: '20px',
            letterSpacing: '-0.03em'
          }}>
            Scan Anything. <br />
            <span className="gradient-text">Know Everything.</span>
          </h1>

          {/* Subtitle */}
          <p style={{
            fontSize: 'clamp(1rem, 2vw, 1.25rem)',
            color: 'var(--text-muted)',
            maxWidth: '700px',
            margin: '0 auto 40px auto',
            lineHeight: 1.6
          }}>
            Identify products instantly with your device camera or image upload. Powered by Google Gemini AI, dual-engine barcode scanning, price intelligence, and multilingual voice assistance.
          </p>

          {/* Action Buttons */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexWrap: 'wrap',
            gap: '16px',
            marginBottom: '50px'
          }}>
            <Link to="/scanner?mode=camera" className="btn-primary" style={{ padding: '14px 28px', fontSize: '1.05rem' }}>
              <Camera size={20} />
              Open Camera Scanner
            </Link>

            <Link to="/scanner?mode=upload" className="btn-secondary" style={{ padding: '14px 26px', fontSize: '1.05rem' }}>
              <Upload size={18} />
              Upload Product Image
            </Link>

            <Link to="/scanner?mode=barcode" style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '14px 24px',
              borderRadius: 'var(--radius-md)',
              background: 'rgba(129, 140, 248, 0.15)',
              border: '1px solid rgba(129, 140, 248, 0.3)',
              color: '#c7d2fe',
              fontWeight: 600,
              fontSize: '1rem',
              transition: 'all 0.25s'
            }}>
              <Barcode size={20} />
              Scan Barcode
            </Link>
          </div>

          {/* Stats Bar */}
          <div className="glass-panel" style={{
            maxWidth: '960px',
            margin: '0 auto',
            padding: '24px 32px',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '20px',
            textAlign: 'center'
          }}>
            <div>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#38bdf8' }}>Gemini 2.5</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Official Google Gen AI Engine</div>
            </div>
            <div style={{ borderLeft: '1px solid var(--border-subtle)' }}>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#818cf8' }}>&lt; 1.5s</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Real-Time Inference Speed</div>
            </div>
            <div style={{ borderLeft: '1px solid var(--border-subtle)' }}>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#34d399' }}>Dual Mode</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>AI Vision + 1D/2D Barcodes</div>
            </div>
            <div style={{ borderLeft: '1px solid var(--border-subtle)' }}>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#c084fc' }}>EN + HI</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Multilingual Voice Assistant</div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Interactive Feature Highlights */}
      <section style={{ padding: '80px 0', borderTop: '1px solid var(--border-subtle)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '50px' }}>
            <span className="badge badge-verified" style={{ marginBottom: '12px' }}>Intelligent Capabilities</span>
            <h2 style={{ fontSize: '2.4rem', marginBottom: '16px' }}>
              Engineered for Modern Consumer Intelligence
            </h2>
            <p style={{ color: 'var(--text-muted)', maxWidth: '600px', margin: '0 auto' }}>
              From package label OCR to ingredient analysis and multi-store price comparisons, SmartScan AI is your complete retail assistant.
            </p>
          </div>

          <div className="grid-3">
            {/* Feature 1 */}
            <div className="glass-panel" style={{ padding: '32px' }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                background: 'rgba(56, 189, 248, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#38bdf8',
                marginBottom: '20px'
              }}>
                <Eye size={26} />
              </div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '12px' }}>Multimodal Vision AI</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', lineHeight: 1.6 }}>
                Uses Google Gemini's advanced multimodal reasoning to identify product name, brand, category, volume, packaging specifications, and confidence metrics without hallucinations.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="glass-panel" style={{ padding: '32px' }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                background: 'rgba(129, 140, 248, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#818cf8',
                marginBottom: '20px'
              }}>
                <Barcode size={26} />
              </div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '12px' }}>Dual-Engine Barcode Scanner</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', lineHeight: 1.6 }}>
                Scan product barcodes via camera with automated instant decoding. Links to both local MySQL catalogs and trusted global product registries (OpenFoodFacts).
              </p>
            </div>

            {/* Feature 3 */}
            <div className="glass-panel" style={{ padding: '32px' }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                background: 'rgba(192, 132, 252, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#c084fc',
                marginBottom: '20px'
              }}>
                <Volume2 size={26} />
              </div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '12px' }}>Voice Assistant (EN / हिंदी)</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', lineHeight: 1.6 }}>
                Accessibility-first text-to-speech audio reader. Listen to product specifications, key ingredients, and summaries in English or Hindi with interactive playback controls.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="glass-panel" style={{ padding: '32px' }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                background: 'rgba(52, 211, 153, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#34d399',
                marginBottom: '20px'
              }}>
                <TrendingUp size={26} />
              </div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '12px' }}>Smart Shopping Assistant</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', lineHeight: 1.6 }}>
                Compare live prices across major retail stores (Amazon, Walmart, Target, Blinkit) with timestamped verification badges and similar product recommendations.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="glass-panel" style={{ padding: '32px' }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                background: 'rgba(251, 191, 36, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fbbf24',
                marginBottom: '20px'
              }}>
                <Layers size={26} />
              </div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '12px' }}>Persistent Scan History</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', lineHeight: 1.6 }}>
                Stores every recognized item in a structured relational database (MySQL with SQLite fallback). Search, filter by category, review previous results, or export history.
              </p>
            </div>

            {/* Feature 6 */}
            <div className="glass-panel" style={{ padding: '32px' }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                background: 'rgba(56, 189, 248, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#38bdf8',
                marginBottom: '20px'
              }}>
                <ShieldCheck size={26} />
              </div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '12px' }}>Anti-Hallucination Engine</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', lineHeight: 1.6 }}>
                Strict visual prompt heuristics distinguish confirmed packaging text from predictions. Unclear or blurry inputs trigger transparent guidance rather than false results.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. How It Works Section */}
      <section style={{ padding: '80px 0', background: 'rgba(15, 23, 42, 0.4)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '60px' }}>
            <span className="badge badge-verified" style={{ marginBottom: '12px' }}>Seamless Workflow</span>
            <h2 style={{ fontSize: '2.4rem', marginBottom: '16px' }}>How SmartScan AI Works</h2>
            <p style={{ color: 'var(--text-muted)', maxWidth: '600px', margin: '0 auto' }}>
              Three intuitive steps from camera snapshot to comprehensive product breakdown.
            </p>
          </div>

          <div className="grid-3" style={{ position: 'relative' }}>
            <div className="glass-panel" style={{ padding: '36px', textAlign: 'center' }}>
              <div style={{
                width: '64px',
                height: '64px',
                margin: '0 auto 24px auto',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #0284c7, #38bdf8)',
                color: '#000',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.5rem',
                fontWeight: 800
              }}>1</div>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '10px' }}>Capture or Upload</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Aim your device camera at any retail package, snap a crisp photo, or choose any saved image from your gallery.
              </p>
            </div>

            <div className="glass-panel" style={{ padding: '36px', textAlign: 'center' }}>
              <div style={{
                width: '64px',
                height: '64px',
                margin: '0 auto 24px auto',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #6366f1, #818cf8)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.5rem',
                fontWeight: 800
              }}>2</div>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '10px' }}>Gemini Neural Analysis</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                The Flask backend invokes the official Google Gen AI SDK to inspect text, logos, nutritional facts, and brand signatures.
              </p>
            </div>

            <div className="glass-panel" style={{ padding: '36px', textAlign: 'center' }}>
              <div style={{
                width: '64px',
                height: '64px',
                margin: '0 auto 24px auto',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #a855f7, #c084fc)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.5rem',
                fontWeight: 800
              }}>3</div>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '10px' }}>Know Everything</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Review full verified product data, listen with the voice assistant, compare store prices, and save results to your scan history.
              </p>
            </div>
          </div>

          <div style={{ textAlign: 'center', marginTop: '50px' }}>
            <Link to="/scanner" className="btn-primary" style={{ padding: '14px 32px', fontSize: '1rem' }}>
              Try SmartScan AI Now
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
