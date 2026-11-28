import React from 'react';
import { Link } from 'react-router-dom';
import { Scan, Heart, Cpu, ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer style={{
      background: '#070a12',
      borderTop: '1px solid var(--border-subtle)',
      padding: '50px 0 30px 0',
      color: 'var(--text-muted)',
      fontSize: '0.88rem'
    }}>
      <div className="container">
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '40px',
          marginBottom: '40px'
        }}>
          {/* Col 1: Brand Info */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #0284c7 0%, #818cf8 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Scan size={18} color="#fff" />
              </div>
              <span style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fff' }}>
                SmartScan<span className="gradient-text">.AI</span>
              </span>
            </div>
            <p style={{ lineHeight: '1.6', marginBottom: '16px', color: 'var(--text-muted)' }}>
              Scan Anything. Know Everything. AI-powered multimodal computer vision and barcode intelligence system built with Google Gemini AI.
            </p>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 12px', borderRadius: '6px', background: 'rgba(56, 189, 248, 0.08)', border: '1px solid rgba(56, 189, 248, 0.2)', fontSize: '0.78rem', color: '#7dd3fc' }}>
              <Cpu size={14} />
              Powered by Google Gemini 2.5 & Flask
            </div>
          </div>

          {/* Col 2: Navigation */}
          <div>
            <h4 style={{ color: '#fff', fontSize: '1rem', marginBottom: '16px', fontWeight: 600 }}>Quick Navigation</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <li><Link to="/" style={{ transition: 'color 0.2s', ':hover': { color: '#38bdf8' } }}>Home Overview</Link></li>
              <li><Link to="/scanner">AI Product Scanner</Link></li>
              <li><Link to="/history">Scan History Archive</Link></li>
              <li><Link to="/about">System Architecture & Tech</Link></li>
              <li><Link to="/contact">Feedback & Contact</Link></li>
            </ul>
          </div>

          {/* Col 3: Key Features */}
          <div>
            <h4 style={{ color: '#fff', fontSize: '1rem', marginBottom: '16px', fontWeight: 600 }}>Core Capabilities</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <li><span style={{ color: 'var(--text-main)' }}>• Multimodal Vision Recognition</span></li>
              <li><span style={{ color: 'var(--text-main)' }}>• Dual-Engine Barcode Lookup</span></li>
              <li><span style={{ color: 'var(--text-main)' }}>• Multilingual Voice Assistant (EN / HI)</span></li>
              <li><span style={{ color: 'var(--text-main)' }}>• Smart Price Comparison & Stores</span></li>
              <li><span style={{ color: 'var(--text-main)' }}>• MySQL Relational History Logs</span></li>
            </ul>
          </div>

          {/* Col 4: Project Notes */}
          <div>
            <h4 style={{ color: '#fff', fontSize: '1rem', marginBottom: '16px', fontWeight: 600 }}>Academic & Presentation</h4>
            <p style={{ lineHeight: '1.6', marginBottom: '14px' }}>
              Engineered as an advanced Full-Stack AI project for university capstone demonstrations and technical hackathons.
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#34d399', fontSize: '0.8rem' }}>
              <ShieldCheck size={16} />
              <span>Full REST API & Security Compliant</span>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div style={{
          borderTop: '1px solid rgba(255, 255, 255, 0.05)',
          paddingTop: '24px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px'
        }}>
          <p>© {new Date().getFullYear()} SmartScan AI System. All rights reserved.</p>
          <p style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            Built with <Heart size={14} color="#f43f5e" fill="#f43f5e" /> for intelligent retail scanning
          </p>
        </div>
      </div>
    </footer>
  );
}
