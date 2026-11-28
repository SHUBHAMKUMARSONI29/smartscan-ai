import React, { useState } from 'react';
import { Mail, MessageSquare, Send, CheckCircle2, AlertCircle, Star, HelpCircle, ChevronDown, ChevronUp } from 'lucide-react';
import axios from 'axios';

export default function Contact() {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [rating, setRating] = useState(5);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  const faqs = [
    {
      q: "How does the AI identify products so accurately?",
      a: "SmartScan AI utilizes Google's official Gemini 2.5 multimodal models. It analyzes package typography, distinctive brand logos, packaging geometry, and front label text simultaneously, returning structured JSON metadata without hallucinating unconfirmed elements."
    },
    {
      q: "Does SmartScan AI work without an internet connection?",
      a: "The camera interface and local catalog history work offline. However, live multimodal AI analysis and international barcode lookups require internet connectivity to communicate with Google Gemini and OpenFoodFacts APIs."
    },
    {
      q: "How do I activate live Gemini AI with my own API key?",
      a: "Simply generate a free API key at Google AI Studio (aistudio.google.com), open the 'backend/.env' file, set 'GEMINI_API_KEY=your_key_here', and restart the Flask backend. The app immediately switches to live Gemini vision!"
    },
    {
      q: "Is MySQL required to run the application?",
      a: "No! The backend features an intelligent dual-engine persistence layer. If MySQL 8.0 is running on your machine, it connects to 'smartscan_db'. If MySQL is not running, it automatically switches to a local SQLite database without crashing."
    }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      setErrorMsg('Please fill out all fields before submitting.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const res = await axios.post('/api/contact', {
        ...formData,
        rating
      });
      setSubmitting(false);
      if (res.data && res.data.success) {
        setSuccessMsg('Thank you for your valuable feedback! We have received your message.');
        setFormData({ name: '', email: '', message: '' });
      }
    } catch (err) {
      setSubmitting(false);
      setErrorMsg('Could not submit message. Please ensure the backend server is running.');
    }
  };

  return (
    <div className="container main-content" style={{ maxWidth: '960px' }}>
      
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1 style={{ fontSize: '2.4rem', marginBottom: '10px' }}>
          Contact & <span className="gradient-text">Feedback</span>
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', maxWidth: '600px', margin: '0 auto' }}>
          Have suggestions, feature requests, or queries regarding SmartScan AI? We would love to hear from you.
        </p>
      </div>

      <div className="grid-2" style={{ gap: '32px', alignItems: 'start' }}>
        
        {/* Contact Form */}
        <div className="glass-panel" style={{ padding: '32px' }}>
          <h2 style={{ fontSize: '1.3rem', marginBottom: '18px', color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MessageSquare size={20} color="#38bdf8" />
            Send Feedback
          </h2>

          {successMsg && (
            <div style={{
              padding: '12px 16px',
              borderRadius: '10px',
              background: 'rgba(52, 211, 153, 0.15)',
              border: '1px solid rgba(52, 211, 153, 0.3)',
              color: '#6ee7b7',
              marginBottom: '20px',
              fontSize: '0.9rem',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <CheckCircle2 size={18} />
              {successMsg}
            </div>
          )}

          {errorMsg && (
            <div style={{
              padding: '12px 16px',
              borderRadius: '10px',
              background: 'rgba(244, 63, 94, 0.15)',
              border: '1px solid rgba(244, 63, 94, 0.3)',
              color: '#fda4af',
              marginBottom: '20px',
              fontSize: '0.9rem',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <AlertCircle size={18} />
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Rating Stars */}
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
                Rate Your SmartScan AI Experience:
              </label>
              <div style={{ display: 'flex', gap: '8px' }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    type="button"
                    key={star}
                    onClick={() => setRating(star)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px' }}
                  >
                    <Star
                      size={24}
                      color={star <= rating ? '#fbbf24' : 'var(--text-dim)'}
                      fill={star <= rating ? '#fbbf24' : 'none'}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Name */}
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '6px' }}>
                Your Name
              </label>
              <input
                type="text"
                placeholder="e.g. Alex Johnson"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  borderRadius: '10px',
                  background: 'rgba(15, 23, 42, 0.8)',
                  border: '1px solid var(--border-subtle)',
                  color: '#fff',
                  fontSize: '0.92rem',
                  outline: 'none'
                }}
              />
            </div>

            {/* Email */}
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '6px' }}>
                Email Address
              </label>
              <input
                type="email"
                placeholder="alex@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  borderRadius: '10px',
                  background: 'rgba(15, 23, 42, 0.8)',
                  border: '1px solid var(--border-subtle)',
                  color: '#fff',
                  fontSize: '0.92rem',
                  outline: 'none'
                }}
              />
            </div>

            {/* Message */}
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '6px' }}>
                Feedback / Query
              </label>
              <textarea
                rows={4}
                placeholder="Share your thoughts, report an issue, or suggest an enhancement..."
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  borderRadius: '10px',
                  background: 'rgba(15, 23, 42, 0.8)',
                  border: '1px solid var(--border-subtle)',
                  color: '#fff',
                  fontSize: '0.92rem',
                  outline: 'none',
                  resize: 'vertical'
                }}
              />
            </div>

            <button
              type="submit"
              className="btn-primary"
              disabled={submitting}
              style={{ marginTop: '8px', padding: '12px' }}
            >
              <Send size={16} />
              {submitting ? 'Submitting...' : 'Submit Message'}
            </button>
          </form>
        </div>

        {/* FAQs Accordion */}
        <div>
          <div className="glass-panel" style={{ padding: '32px' }}>
            <h2 style={{ fontSize: '1.3rem', marginBottom: '20px', color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <HelpCircle size={20} color="#818cf8" />
              Frequently Asked Questions
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {faqs.map((faq, i) => {
                const isOpen = openFaq === i;
                return (
                  <div
                    key={i}
                    style={{
                      borderRadius: '12px',
                      background: 'rgba(15, 23, 42, 0.6)',
                      border: '1px solid var(--border-subtle)',
                      overflow: 'hidden'
                    }}
                  >
                    <button
                      onClick={() => setOpenFaq(isOpen ? null : i)}
                      style={{
                        width: '100%',
                        padding: '16px 20px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        textAlign: 'left',
                        color: isOpen ? '#38bdf8' : '#fff',
                        fontWeight: 600,
                        fontSize: '0.92rem',
                        gap: '12px'
                      }}
                    >
                      <span>{faq.q}</span>
                      {isOpen ? <ChevronUp size={18} style={{ flexShrink: 0 }} /> : <ChevronDown size={18} style={{ flexShrink: 0 }} />}
                    </button>

                    {isOpen && (
                      <div style={{
                        padding: '0 20px 18px 20px',
                        color: 'var(--text-muted)',
                        fontSize: '0.88rem',
                        lineHeight: 1.6
                      }}>
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
