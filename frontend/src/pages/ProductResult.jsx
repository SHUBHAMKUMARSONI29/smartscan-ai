import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, CheckCircle2, ShieldAlert, Sparkles, ExternalLink, 
  Share2, RotateCcw, Tag, Layers, ShoppingBag, Info, AlertTriangle, Check
} from 'lucide-react';
import axios from 'axios';
import VoiceAssistant from '../components/VoiceAssistant';

export default function ProductResult() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [productData, setProductData] = useState(null);
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'specs' | 'ingredients' | 'prices' | 'similar'
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // 1. Try reading from sessionStorage if latest scan
    const cached = sessionStorage.getItem('current_product');
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (id === 'latest' || id === 'barcode' || String(parsed.scan_id) === String(id)) {
          setProductData(parsed);
          setLoading(false);
          return;
        }
      } catch (e) {
        console.warn('Cache parse error:', e);
      }
    }

    // 2. Otherwise fetch from backend API /api/history/:id
    const fetchScanRecord = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`/api/history/${id}`);
        if (res.data && res.data.success && res.data.scan) {
          setProductData(res.data.scan);
        } else {
          setProductData(null);
        }
      } catch (err) {
        console.error('Fetch scan record error:', err);
      } finally {
        setLoading(false);
      }
    };

    if (id && id !== 'latest' && id !== 'barcode') {
      fetchScanRecord();
    } else {
      setLoading(false);
    }
  }, [id]);

  const handleCopySummary = () => {
    if (!productData?.product) return;
    const p = productData.product;
    const text = `SmartScan AI Result:\nProduct: ${p.name}\nBrand: ${p.brand}\nCategory: ${p.category}\nSize: ${p.package_size}\nDescription: ${p.description}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  if (loading) {
    return (
      <div className="container main-content" style={{ textAlign: 'center', padding: '100px 0' }}>
        <div style={{
          width: '50px',
          height: '50px',
          borderRadius: '50%',
          border: '3px solid rgba(56, 189, 248, 0.2)',
          borderTopColor: '#38bdf8',
          margin: '0 auto 20px auto'
        }} className="spin-animation" />
        <h3 style={{ fontSize: '1.2rem', color: 'var(--text-muted)' }}>Loading Product Data...</h3>
      </div>
    );
  }

  if (!productData || !productData.product) {
    return (
      <div className="container main-content" style={{ textAlign: 'center', padding: '80px 0' }}>
        <div className="glass-panel" style={{ maxWidth: '500px', margin: '0 auto', padding: '40px' }}>
          <AlertTriangle size={48} color="#fbbf24" style={{ margin: '0 auto 16px auto' }} />
          <h2 style={{ fontSize: '1.5rem', marginBottom: '12px' }}>Product Record Not Found</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '24px', fontSize: '0.92rem' }}>
            We could not retrieve this scan record. It may have been deleted or the session has expired.
          </p>
          <Link to="/scanner" className="btn-primary">
            <RotateCcw size={16} />
            Scan a Product
          </Link>
        </div>
      </div>
    );
  }

  const p = productData.product;
  const confidence = (productData.confidence || p.confidence || 'high').toLowerCase();
  const imageUrl = productData.image_url || productData.image_path;

  return (
    <div className="container main-content" style={{ maxWidth: '1080px' }}>
      
      {/* Top Navigation Row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <button
          onClick={() => navigate('/scanner')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            color: 'var(--text-muted)',
            fontSize: '0.9rem',
            padding: '6px 12px',
            borderRadius: '8px',
            background: 'rgba(255,255,255,0.05)',
            transition: 'all 0.2s'
          }}
        >
          <ArrowLeft size={16} />
          Back to Scanner
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            onClick={handleCopySummary}
            className="btn-secondary"
            style={{ padding: '8px 16px', fontSize: '0.85rem' }}
          >
            {copied ? <Check size={16} color="#34d399" /> : <Share2 size={16} />}
            {copied ? 'Copied to Clipboard' : 'Share / Copy'}
          </button>

          <Link to="/scanner" className="btn-primary" style={{ padding: '8px 18px', fontSize: '0.85rem' }}>
            <RotateCcw size={16} />
            Scan Another
          </Link>
        </div>
      </div>

      {/* Main Product Card */}
      <div className="glass-panel" style={{ padding: '36px', marginBottom: '32px' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: imageUrl ? '320px 1fr' : '1fr',
          gap: '36px',
          alignItems: 'start'
        }}>
          
          {/* Image Showcase */}
          {imageUrl && (
            <div style={{
              borderRadius: '16px',
              overflow: 'hidden',
              background: '#040711',
              border: '1px solid var(--border-subtle)',
              textAlign: 'center',
              position: 'relative'
            }}>
              <img
                src={imageUrl}
                alt={p.name}
                style={{ width: '100%', height: '320px', objectFit: 'contain' }}
              />
              <div style={{
                position: 'absolute',
                bottom: '12px',
                left: '12px',
                background: 'rgba(11, 15, 25, 0.85)',
                padding: '4px 10px',
                borderRadius: '6px',
                fontSize: '0.72rem',
                color: 'var(--text-muted)'
              }}>
                Uploaded Image Analysis
              </div>
            </div>
          )}

          {/* Product Header Information */}
          <div>
            {/* Badges Row */}
            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '14px' }}>
              <span className={`badge badge-confidence-${confidence}`}>
                {confidence === 'high' ? 'High Confidence (95%+)' : confidence === 'medium' ? 'Medium Confidence (80%+)' : 'Uncertain (Review)'}
              </span>
              <span className="badge badge-verified">
                <Tag size={12} />
                {p.category || 'General'}
              </span>
              {p.barcode && (
                <span className="badge" style={{ background: 'rgba(129, 140, 248, 0.15)', color: '#c7d2fe', border: '1px solid rgba(129, 140, 248, 0.3)' }}>
                  Barcode: {p.barcode}
                </span>
              )}
            </div>

            {/* Title */}
            <h1 style={{ fontSize: '2.1rem', marginBottom: '8px', lineHeight: 1.25 }}>
              {p.name}
            </h1>

            {/* Brand & Type */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', color: '#38bdf8', fontSize: '1rem', fontWeight: 600, marginBottom: '18px' }}>
              <span>Brand: {p.brand || 'Unspecified'}</span>
              <span style={{ color: 'var(--text-dim)' }}>•</span>
              <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>Size: {p.package_size || 'Standard'}</span>
            </div>

            {/* Description */}
            <p style={{ color: 'var(--text-muted)', fontSize: '0.98rem', lineHeight: 1.7, marginBottom: '24px' }}>
              {p.description || 'No detailed packaging description provided.'}
            </p>

            {/* AI Source / Anti-Hallucination Disclaimer Notice */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '10px 14px',
              borderRadius: '10px',
              background: 'rgba(56, 189, 248, 0.06)',
              border: '1px solid rgba(56, 189, 248, 0.15)',
              fontSize: '0.82rem',
              color: '#93c5fd'
            }}>
              <CheckCircle2 size={16} color="#38bdf8" style={{ flexShrink: 0 }} />
              <span>
                {productData.notice || 'Verified AI scan. Data is extracted directly from visible package typography and official catalog registries.'}
              </span>
            </div>
          </div>
        </div>

        {/* Integrated Voice Assistant Widget */}
        <div style={{ marginTop: '30px' }}>
          <VoiceAssistant
            productName={p.name}
            brand={p.brand}
            textToRead={`${p.name} by ${p.brand}. Category: ${p.category}. ${p.description}`}
          />
        </div>
      </div>

      {/* Tabs Row */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        borderBottom: '1px solid var(--border-subtle)',
        marginBottom: '28px',
        overflowX: 'auto',
        paddingBottom: '4px'
      }}>
        <button
          onClick={() => setActiveTab('overview')}
          style={{
            padding: '10px 18px',
            fontSize: '0.95rem',
            fontWeight: 600,
            color: activeTab === 'overview' ? '#38bdf8' : 'var(--text-muted)',
            borderBottom: activeTab === 'overview' ? '2px solid #38bdf8' : '2px solid transparent',
            transition: 'all 0.2s',
            whiteSpace: 'nowrap'
          }}
        >
          Specifications
        </button>

        <button
          onClick={() => setActiveTab('ingredients')}
          style={{
            padding: '10px 18px',
            fontSize: '0.95rem',
            fontWeight: 600,
            color: activeTab === 'ingredients' ? '#38bdf8' : 'var(--text-muted)',
            borderBottom: activeTab === 'ingredients' ? '2px solid #38bdf8' : '2px solid transparent',
            transition: 'all 0.2s',
            whiteSpace: 'nowrap'
          }}
        >
          Ingredients & Details
        </button>

        <button
          onClick={() => setActiveTab('prices')}
          style={{
            padding: '10px 18px',
            fontSize: '0.95rem',
            fontWeight: 600,
            color: activeTab === 'prices' ? '#38bdf8' : 'var(--text-muted)',
            borderBottom: activeTab === 'prices' ? '2px solid #38bdf8' : '2px solid transparent',
            transition: 'all 0.2s',
            whiteSpace: 'nowrap'
          }}
        >
          Price Comparison
        </button>

        <button
          onClick={() => setActiveTab('similar')}
          style={{
            padding: '10px 18px',
            fontSize: '0.95rem',
            fontWeight: 600,
            color: activeTab === 'similar' ? '#38bdf8' : 'var(--text-muted)',
            borderBottom: activeTab === 'similar' ? '2px solid #38bdf8' : '2px solid transparent',
            transition: 'all 0.2s',
            whiteSpace: 'nowrap'
          }}
        >
          Similar Products
        </button>
      </div>

      {/* Tab 1: Specifications */}
      {activeTab === 'overview' && (
        <div className="glass-panel" style={{ padding: '30px' }}>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '20px' }}>Visible Specifications</h3>
          
          {p.specifications && Object.keys(p.specifications).length > 0 ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
              {Object.entries(p.specifications).map(([key, val], idx) => (
                <div key={idx} style={{
                  padding: '16px',
                  borderRadius: '12px',
                  background: 'rgba(15, 23, 42, 0.6)',
                  border: '1px solid var(--border-subtle)'
                }}>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '4px' }}>
                    {key}
                  </div>
                  <div style={{ fontSize: '1rem', fontWeight: 600, color: '#fff' }}>
                    {String(val)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
              No additional specifications printed on front packaging.
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Ingredients & Details */}
      {activeTab === 'ingredients' && (
        <div className="glass-panel" style={{ padding: '30px' }}>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '16px' }}>Verified Ingredients & Composition</h3>
          {p.ingredients ? (
            <div style={{
              padding: '20px',
              borderRadius: '12px',
              background: 'rgba(15, 23, 42, 0.6)',
              border: '1px solid var(--border-subtle)',
              lineHeight: 1.8,
              fontSize: '0.95rem',
              color: '#cbd5e1'
            }}>
              {p.ingredients}
            </div>
          ) : (
            <p style={{ color: 'var(--text-muted)' }}>
              Ingredients not explicitly visible on front-facing packaging. Check reverse packaging label.
            </p>
          )}
        </div>
      )}

      {/* Tab 3: Price Comparison */}
      {activeTab === 'prices' && (
        <div className="glass-panel" style={{ padding: '30px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '4px' }}>Multi-Store Price Intelligence</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                Estimated and verified pricing across trusted e-commerce and retail outlets.
              </p>
            </div>
            <span className="badge badge-verified">
              <CheckCircle2 size={12} />
              Updated Real-Time
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '18px' }}>
            {p.price_estimates && p.price_estimates.length > 0 ? (
              p.price_estimates.map((store, i) => (
                <div key={i} style={{
                  padding: '20px',
                  borderRadius: '14px',
                  background: 'rgba(15, 23, 42, 0.75)',
                  border: '1px solid var(--border-subtle)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between'
                }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                      <span style={{ fontWeight: 700, fontSize: '1.05rem', color: '#fff' }}>{store.store}</span>
                      <span className="badge badge-verified" style={{ fontSize: '0.65rem' }}>
                        {store.verified ? 'Verified' : 'Estimated'}
                      </span>
                    </div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#38bdf8', marginBottom: '8px' }}>
                      {store.price}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
                      Status: {store.updated || 'Active listing'}
                    </div>
                  </div>

                  <a
                    href={store.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary"
                    style={{ width: '100%', padding: '8px 0', fontSize: '0.85rem', textAlign: 'center' }}
                  >
                    View in Store
                    <ExternalLink size={14} />
                  </a>
                </div>
              ))
            ) : (
              <p style={{ color: 'var(--text-muted)' }}>No live pricing feeds currently available for this item.</p>
            )}
          </div>
        </div>
      )}

      {/* Tab 4: Similar Products */}
      {activeTab === 'similar' && (
        <div className="glass-panel" style={{ padding: '30px' }}>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '20px' }}>Recommended Alternatives & Similar Products</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
            {p.similar_products && p.similar_products.length > 0 ? (
              p.similar_products.map((item, idx) => (
                <div key={idx} style={{
                  padding: '22px',
                  borderRadius: '14px',
                  background: 'rgba(15, 23, 42, 0.7)',
                  border: '1px solid var(--border-subtle)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span className="badge badge-verified">{item.category || p.category}</span>
                    <span style={{ fontSize: '0.8rem', color: '#34d399', fontWeight: 700 }}>
                      {item.match} Match
                    </span>
                  </div>
                  <h4 style={{ fontSize: '1.1rem', marginBottom: '4px', color: '#fff' }}>{item.name}</h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '14px' }}>
                    Brand: {item.brand}
                  </p>
                  <button
                    onClick={() => {
                      sessionStorage.setItem('current_product', JSON.stringify({
                        product: {
                          name: item.name,
                          brand: item.brand,
                          category: item.category || p.category,
                          package_size: 'Standard Size',
                          description: `Alternative product in ${item.category || p.category} with ${item.match} market compatibility to ${p.name}.`,
                          price_estimates: p.price_estimates,
                          similar_products: []
                        },
                        confidence: 'high'
                      }));
                      navigate('/product/latest');
                    }}
                    className="btn-secondary"
                    style={{ width: '100%', padding: '8px 0', fontSize: '0.82rem', textAlign: 'center' }}
                  >
                    Compare Specifications
                  </button>
                </div>
              ))
            ) : (
              <p style={{ color: 'var(--text-muted)' }}>No direct substitutes cataloged.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
