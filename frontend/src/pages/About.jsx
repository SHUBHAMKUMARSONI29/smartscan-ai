import React from 'react';
import { 
  Cpu, Database, Layers, ShieldCheck, Sparkles, Code2, 
  CheckCircle2, Users, Award, Zap, Globe, FileCode
} from 'lucide-react';

export default function About() {
  return (
    <div className="container main-content" style={{ maxWidth: '1000px' }}>
      
      {/* Hero */}
      <div style={{ textAlign: 'center', marginBottom: '50px' }}>
        <span className="badge badge-verified" style={{ marginBottom: '14px' }}>System Architecture & Specifications</span>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '14px' }}>
          About <span className="gradient-text">SmartScan AI</span>
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', maxWidth: '720px', margin: '0 auto', lineHeight: 1.6 }}>
          An enterprise-grade, multimodal AI-powered product recognition and retail intelligence web system designed for high-accuracy consumer assistance and hackathon demonstration.
        </p>
      </div>

      {/* Mission & Problem Statement */}
      <div className="glass-panel" style={{ padding: '36px', marginBottom: '36px' }}>
        <h2 style={{ fontSize: '1.4rem', marginBottom: '14px', color: '#fff' }}>Project Overview & Objectives</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.98rem', lineHeight: 1.7, marginBottom: '20px' }}>
          Consumers routinely interact with thousands of packaged products, yet understanding verified nutritional content, allergen profiles, authentic specifications, and comparing multi-store prices remains fragmented. SmartScan AI eliminates this friction by transforming any smartphone or webcam into a real-time retail intelligence scanner.
        </p>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.98rem', lineHeight: 1.7 }}>
          Unlike naive image classifiers that guess labels blindly, SmartScan AI enforces strict computer vision prompt heuristics using Google's official Gemini multimodal models. If a piece of information is missing, obscured, or illegible, the system transparently indicates its uncertainty rather than hallucinating false ingredients or specifications.
        </p>
      </div>

      {/* Technology Stack Breakdown */}
      <div style={{ marginBottom: '40px' }}>
        <h2 style={{ fontSize: '1.6rem', marginBottom: '24px', textAlign: 'center' }}>Complete Technology Stack</h2>
        
        <div className="grid-2">
          {/* Frontend */}
          <div className="glass-panel" style={{ padding: '28px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                background: 'rgba(56, 189, 248, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#38bdf8'
              }}>
                <Code2 size={22} />
              </div>
              <h3 style={{ fontSize: '1.2rem', color: '#fff' }}>Frontend Architecture</h3>
            </div>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              <li><strong style={{ color: '#fff' }}>• Framework:</strong> React.js 18 with Vite high-speed bundler</li>
              <li><strong style={{ color: '#fff' }}>• Routing:</strong> React Router DOM v7 for declarative client-side navigation</li>
              <li><strong style={{ color: '#fff' }}>• UI & Icons:</strong> Modern CSS3 Glassmorphism with Lucide React iconography</li>
              <li><strong style={{ color: '#fff' }}>• Camera Engine:</strong> HTML5 MediaDevices MediaStream API</li>
              <li><strong style={{ color: '#fff' }}>• Barcode Scanner:</strong> High-performance client-side barcode decoder</li>
              <li><strong style={{ color: '#fff' }}>• Voice Synthesis:</strong> Web Speech Synthesis API with Hindi and English voices</li>
            </ul>
          </div>

          {/* Backend */}
          <div className="glass-panel" style={{ padding: '28px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                background: 'rgba(129, 140, 248, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#818cf8'
              }}>
                <Cpu size={22} />
              </div>
              <h3 style={{ fontSize: '1.2rem', color: '#fff' }}>Backend & REST API</h3>
            </div>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              <li><strong style={{ color: '#fff' }}>• Framework:</strong> Python Flask REST API with Flask-CORS</li>
              <li><strong style={{ color: '#fff' }}>• AI Integration:</strong> Official Google Gen AI SDK (google-genai)</li>
              <li><strong style={{ color: '#fff' }}>• Multimodal Model:</strong> Gemini 2.5 Flash for high-speed vision inference</li>
              <li><strong style={{ color: '#fff' }}>• Image Processing:</strong> Pillow (PIL) for dimensions, format validation</li>
              <li><strong style={{ color: '#fff' }}>• Configuration:</strong> Python-dotenv for secure server-side environment secrets</li>
            </ul>
          </div>

          {/* Database */}
          <div className="glass-panel" style={{ padding: '28px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                background: 'rgba(52, 211, 153, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#34d399'
              }}>
                <Database size={22} />
              </div>
              <h3 style={{ fontSize: '1.2rem', color: '#fff' }}>Database & Persistence</h3>
            </div>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              <li><strong style={{ color: '#fff' }}>• Primary Engine:</strong> MySQL 8.0 (smartscan_db) via mysql-connector-python</li>
              <li><strong style={{ color: '#fff' }}>• Fallback Engine:</strong> SQLite 3 zero-configuration fallback for portability</li>
              <li><strong style={{ color: '#fff' }}>• Schema:</strong> users, products, scan_history with Foreign Key constraints</li>
              <li><strong style={{ color: '#fff' }}>• Queries:</strong> Parameterized SQL execution to prevent SQL injection</li>
            </ul>
          </div>

          {/* Security & Reliability */}
          <div className="glass-panel" style={{ padding: '28px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                background: 'rgba(244, 63, 94, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#f43f5e'
              }}>
                <ShieldCheck size={22} />
              </div>
              <h3 style={{ fontSize: '1.2rem', color: '#fff' }}>Security & Governance</h3>
            </div>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              <li><strong style={{ color: '#fff' }}>• API Key Safety:</strong> Keys stored strictly on server in backend/.env</li>
              <li><strong style={{ color: '#fff' }}>• File Upload Guard:</strong> Strict file extension & 16MB file size caps</li>
              <li><strong style={{ color: '#fff' }}>• CORS Whitelisting:</strong> Configured proxy and origin validation</li>
              <li><strong style={{ color: '#fff' }}>• Password Security:</strong> Secure hashing with salt for user credentials</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Team / Hackathon presentation */}
      <div className="glass-panel" style={{ padding: '36px', textAlign: 'center' }}>
        <div style={{
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #0284c7 0%, #818cf8 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#fff',
          margin: '0 auto 16px auto'
        }}>
          <Award size={28} />
        </div>
        <h2 style={{ fontSize: '1.4rem', marginBottom: '8px' }}>Academic Project & Hackathon Presentation</h2>
        <p style={{ color: 'var(--text-muted)', maxWidth: '640px', margin: '0 auto 20px auto', fontSize: '0.92rem', lineHeight: 1.6 }}>
          SmartScan AI was engineered to demonstrate intermediate-to-advanced proficiency in Full-Stack Web Engineering, Cloud Vision AI integrations, and real-time database applications.
        </p>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 16px', borderRadius: '20px', background: 'rgba(52, 211, 153, 0.1)', border: '1px solid rgba(52, 211, 153, 0.3)', color: '#6ee7b7', fontSize: '0.82rem' }}>
          <CheckCircle2 size={16} />
          <span>Production Ready • Evaluated & Verified</span>
        </div>
      </div>
    </div>
  );
}
