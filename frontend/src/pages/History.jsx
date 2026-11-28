import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  History as HistoryIcon, Search, Trash2, Calendar, Tag, 
  ExternalLink, ArrowRight, Download, Filter, AlertCircle, Sparkles
} from 'lucide-react';
import axios from 'axios';

export default function History() {
  const [historyItems, setHistoryItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/history');
      if (res.data && res.data.history) {
        setHistoryItems(res.data.history);
      }
    } catch (err) {
      console.error('Failed to load history:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleDeleteItem = async (scanId) => {
    try {
      await axios.delete(`/api/history/${scanId}`);
      setHistoryItems(prev => prev.filter(item => item.scan_id !== scanId));
      setDeleteConfirmId(null);
      setMessage('Scan record removed successfully.');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      console.error('Delete error:', err);
      setMessage('Failed to delete scan record.');
    }
  };

  const handleClearAll = async () => {
    if (!window.confirm('Are you sure you want to clear your entire scan history? This action cannot be undone.')) {
      return;
    }
    try {
      await axios.delete('/api/history');
      setHistoryItems([]);
      setMessage('All scan records have been cleared.');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      console.error('Clear history error:', err);
      setMessage('Failed to clear history.');
    }
  };

  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(historyItems, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `smartscan_history_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Unique categories for filter pills
  const categories = ['All', ...new Set(historyItems.map(item => item.product?.category).filter(Boolean))];

  // Filtering
  const filteredItems = historyItems.filter(item => {
    const p = item.product || {};
    const matchesSearch = 
      (p.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.brand || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.category || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.barcode || '').includes(searchTerm);
    
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="container main-content" style={{ maxWidth: '1080px' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', marginBottom: '32px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              background: 'rgba(56, 189, 248, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#38bdf8'
            }}>
              <HistoryIcon size={20} />
            </div>
            <h1 style={{ fontSize: '2rem' }}>Scan History</h1>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            Browse, search, and manage all your past product recognitions and database records.
          </p>
        </div>

        {/* Global actions */}
        {historyItems.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              onClick={handleExportJSON}
              className="btn-secondary"
              style={{ padding: '8px 16px', fontSize: '0.85rem' }}
            >
              <Download size={15} />
              Export JSON
            </button>
            <button
              onClick={handleClearAll}
              className="btn-outline-danger"
              style={{ padding: '8px 16px', fontSize: '0.85rem' }}
            >
              <Trash2 size={15} />
              Clear All
            </button>
          </div>
        )}
      </div>

      {/* Alert Banner */}
      {message && (
        <div style={{
          padding: '12px 18px',
          borderRadius: '10px',
          background: 'rgba(56, 189, 248, 0.15)',
          border: '1px solid rgba(56, 189, 248, 0.3)',
          color: '#7dd3fc',
          marginBottom: '20px',
          fontSize: '0.9rem'
        }}>
          {message}
        </div>
      )}

      {/* Search & Category Filter Controls */}
      <div className="glass-panel" style={{ padding: '20px', marginBottom: '28px' }}>
        <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', alignItems: 'center' }}>
          
          {/* Search Bar */}
          <div style={{ flex: 1, minWidth: '260px', position: 'relative' }}>
            <Search size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              placeholder="Search by product name, brand, barcode, category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 14px 10px 42px',
                borderRadius: '10px',
                background: 'rgba(15, 23, 42, 0.8)',
                border: '1px solid var(--border-subtle)',
                color: '#fff',
                fontSize: '0.9rem',
                outline: 'none'
              }}
            />
          </div>

          {/* Category Filter Pills */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
            {categories.map((cat, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedCategory(cat)}
                style={{
                  padding: '6px 14px',
                  borderRadius: '20px',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                  background: selectedCategory === cat ? 'rgba(56, 189, 248, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                  border: selectedCategory === cat ? '1px solid #38bdf8' : '1px solid var(--border-subtle)',
                  color: selectedCategory === cat ? '#38bdf8' : 'var(--text-muted)',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* History Items List / Grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 0' }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            border: '3px solid rgba(56, 189, 248, 0.2)',
            borderTopColor: '#38bdf8',
            margin: '0 auto 16px auto'
          }} className="spin-animation" />
          <p style={{ color: 'var(--text-muted)' }}>Retrieving scan records from database...</p>
        </div>
      ) : filteredItems.length === 0 ? (
        /* Empty State */
        <div className="glass-panel" style={{ padding: '60px 20px', textAlign: 'center' }}>
          <HistoryIcon size={56} style={{ color: 'var(--text-dim)', margin: '0 auto 16px auto' }} />
          <h3 style={{ fontSize: '1.3rem', marginBottom: '8px' }}>No Scan Records Found</h3>
          <p style={{ color: 'var(--text-muted)', maxWidth: '440px', margin: '0 auto 24px auto', fontSize: '0.92rem' }}>
            {searchTerm || selectedCategory !== 'All' 
              ? 'No products match your current search or category filter.' 
              : 'You have not scanned any products yet. Use the camera or upload an image to start.'}
          </p>
          <Link to="/scanner" className="btn-primary">
            <Sparkles size={16} />
            Start New Scan
          </Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
          {filteredItems.map((item) => {
            const p = item.product || {};
            const conf = (item.confidence || 'high').toLowerCase();
            const dateStr = item.scanned_at ? new Date(item.scanned_at).toLocaleString() : 'Recently';

            return (
              <div
                key={item.scan_id}
                className="glass-panel"
                style={{
                  padding: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  position: 'relative'
                }}
              >
                <div>
                  {/* Top Badges */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                    <span className={`badge badge-confidence-${conf}`}>
                      {conf} confidence
                    </span>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Calendar size={12} />
                      {dateStr}
                    </span>
                  </div>

                  {/* Thumbnail if image exists */}
                  {item.image_path && (
                    <div style={{
                      height: '140px',
                      borderRadius: '10px',
                      overflow: 'hidden',
                      background: '#040711',
                      marginBottom: '14px',
                      border: '1px solid var(--border-subtle)'
                    }}>
                      <img
                        src={item.image_path}
                        alt={p.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </div>
                  )}

                  {/* Title & Brand */}
                  <h3 style={{ fontSize: '1.15rem', marginBottom: '6px', lineHeight: 1.3, color: '#fff' }}>
                    {p.name}
                  </h3>
                  <div style={{ fontSize: '0.85rem', color: '#38bdf8', fontWeight: 600, marginBottom: '8px' }}>
                    {p.brand} <span style={{ color: 'var(--text-dim)', fontWeight: 400 }}>({p.category || 'General'})</span>
                  </div>

                  {/* Description preview */}
                  <p style={{
                    color: 'var(--text-muted)',
                    fontSize: '0.85rem',
                    lineHeight: 1.5,
                    marginBottom: '16px',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden'
                  }}>
                    {p.description || 'Verified product scan.'}
                  </p>
                </div>

                {/* Card Action Row */}
                <div style={{
                  borderTop: '1px solid var(--border-subtle)',
                  paddingTop: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}>
                  <button
                    onClick={() => {
                      sessionStorage.setItem('current_product', JSON.stringify({
                        scan_id: item.scan_id,
                        product: p,
                        confidence: item.confidence,
                        image_url: item.image_path
                      }));
                      navigate(`/product/${item.scan_id}`);
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      color: '#38bdf8',
                      fontSize: '0.88rem',
                      fontWeight: 600
                    }}
                  >
                    View Details
                    <ArrowRight size={14} />
                  </button>

                  {/* Delete Button */}
                  {deleteConfirmId === item.scan_id ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <button
                        onClick={() => handleDeleteItem(item.scan_id)}
                        className="btn-outline-danger"
                        style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                      >
                        Confirm
                      </button>
                      <button
                        onClick={() => setDeleteConfirmId(null)}
                        style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setDeleteConfirmId(item.scan_id)}
                      style={{ color: 'var(--text-dim)', padding: '6px', borderRadius: '6px', transition: 'color 0.2s' }}
                      title="Delete record"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
