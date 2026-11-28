import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Scan, History, Info, Mail, Menu, X, Sparkles, CheckCircle2, AlertCircle, Barcode } from 'lucide-react';
import axios from 'axios';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [backendStatus, setBackendStatus] = useState('checking'); // 'online' | 'offline' | 'checking'
  const [dbEngine, setDbEngine] = useState('');
  const location = useLocation();

  useEffect(() => {
    const checkBackend = async () => {
      try {
        const res = await axios.get('/api/health', { timeout: 3000 });
        if (res.data && res.data.status === 'online') {
          setBackendStatus('online');
          setDbEngine(res.data.database_engine || 'active');
        } else {
          setBackendStatus('offline');
        }
      } catch (err) {
        setBackendStatus('offline');
      }
    };
    checkBackend();
    const interval = setInterval(checkBackend, 15000);
    return () => clearInterval(interval);
  }, []);

  const isActive = (path) => location.pathname === path;

  return (
    <nav style={{
      position: 'sticky',
      top: 0,
      zIndex: 100,
      background: 'rgba(11, 15, 25, 0.85)',
      backdropFilter: 'blur(16px)',
      borderBottom: '1px solid var(--border-subtle)',
      transition: 'all 0.3s ease'
    }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '72px' }}>
        {/* Brand Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #0284c7 0%, #818cf8 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 18px rgba(56, 189, 248, 0.45)'
          }}>
            <Scan size={24} color="#ffffff" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '1.35rem', fontWeight: 800, letterSpacing: '-0.03em', color: '#fff' }}>
                SmartScan<span className="gradient-text">.AI</span>
              </span>
            </div>
            <p style={{ fontSize: '0.68rem', color: 'var(--text-muted)', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
              Scan Anything. Know Everything.
            </p>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <div style={{ display: 'none', alignItems: 'center', gap: '8px' }} className="desktop-nav">
          <Link to="/" style={{
            padding: '8px 16px',
            borderRadius: '8px',
            fontSize: '0.92rem',
            fontWeight: 500,
            color: isActive('/') ? '#38bdf8' : 'var(--text-muted)',
            background: isActive('/') ? 'rgba(56, 189, 248, 0.1)' : 'transparent',
            transition: 'all 0.2s ease'
          }}>
            Home
          </Link>
          <Link to="/scanner" style={{
            padding: '8px 16px',
            borderRadius: '8px',
            fontSize: '0.92rem',
            fontWeight: 500,
            color: isActive('/scanner') ? '#38bdf8' : 'var(--text-muted)',
            background: isActive('/scanner') ? 'rgba(56, 189, 248, 0.1)' : 'transparent',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            transition: 'all 0.2s ease'
          }}>
            <Sparkles size={16} color="#c084fc" />
            AI Scanner
          </Link>
          <Link to="/history" style={{
            padding: '8px 16px',
            borderRadius: '8px',
            fontSize: '0.92rem',
            fontWeight: 500,
            color: isActive('/history') ? '#38bdf8' : 'var(--text-muted)',
            background: isActive('/history') ? 'rgba(56, 189, 248, 0.1)' : 'transparent',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            transition: 'all 0.2s ease'
          }}>
            <History size={16} />
            Scan History
          </Link>
          <Link to="/about" style={{
            padding: '8px 16px',
            borderRadius: '8px',
            fontSize: '0.92rem',
            fontWeight: 500,
            color: isActive('/about') ? '#38bdf8' : 'var(--text-muted)',
            background: isActive('/about') ? 'rgba(56, 189, 248, 0.1)' : 'transparent',
            transition: 'all 0.2s ease'
          }}>
            About
          </Link>
          <Link to="/contact" style={{
            padding: '8px 16px',
            borderRadius: '8px',
            fontSize: '0.92rem',
            fontWeight: 500,
            color: isActive('/contact') ? '#38bdf8' : 'var(--text-muted)',
            background: isActive('/contact') ? 'rgba(56, 189, 248, 0.1)' : 'transparent',
            transition: 'all 0.2s ease'
          }}>
            Contact
          </Link>
        </div>

        {/* Status Indicator & CTA */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          {/* Backend Status Dot */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '4px 10px',
            borderRadius: '20px',
            background: 'rgba(15, 23, 42, 0.6)',
            border: '1px solid var(--border-subtle)',
            fontSize: '0.75rem',
            color: 'var(--text-muted)'
          }} title={`Backend Engine: ${dbEngine || 'checking'}`}>
            <span style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: backendStatus === 'online' ? '#34d399' : backendStatus === 'checking' ? '#fbbf24' : '#f43f5e',
              boxShadow: backendStatus === 'online' ? '0 0 8px #34d399' : 'none'
            }} />
            <span style={{ display: 'none' }} className="status-label">
              {backendStatus === 'online' ? `API Online (${dbEngine})` : 'Offline'}
            </span>
          </div>

          <Link to="/scanner" className="btn-primary" style={{ padding: '8px 18px', fontSize: '0.88rem' }}>
            <Scan size={16} />
            Scan Now
          </Link>

          {/* Mobile hamburger button */}
          <button 
            onClick={() => setIsOpen(!isOpen)}
            className="mobile-toggle"
            style={{
              display: 'none',
              color: 'var(--text-main)',
              padding: '6px'
            }}
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isOpen && (
        <div style={{
          background: 'rgba(15, 23, 42, 0.98)',
          borderBottom: '1px solid var(--border-subtle)',
          padding: '16px 24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px'
        }}>
          <Link to="/" onClick={() => setIsOpen(false)} style={{ color: isActive('/') ? '#38bdf8' : 'var(--text-main)', padding: '8px 0' }}>Home</Link>
          <Link to="/scanner" onClick={() => setIsOpen(false)} style={{ color: isActive('/scanner') ? '#38bdf8' : 'var(--text-main)', padding: '8px 0' }}>AI Scanner</Link>
          <Link to="/history" onClick={() => setIsOpen(false)} style={{ color: isActive('/history') ? '#38bdf8' : 'var(--text-main)', padding: '8px 0' }}>Scan History</Link>
          <Link to="/about" onClick={() => setIsOpen(false)} style={{ color: isActive('/about') ? '#38bdf8' : 'var(--text-main)', padding: '8px 0' }}>About Project</Link>
          <Link to="/contact" onClick={() => setIsOpen(false)} style={{ color: isActive('/contact') ? '#38bdf8' : 'var(--text-main)', padding: '8px 0' }}>Contact & Feedback</Link>
        </div>
      )}

      <style>{`
        @media (min-width: 768px) {
          .desktop-nav { display: flex !important; }
          .status-label { display: inline !important; }
          .mobile-toggle { display: none !important; }
        }
        @media (max-width: 767px) {
          .mobile-toggle { display: block !important; }
        }
      `}</style>
    </nav>
  );
}
