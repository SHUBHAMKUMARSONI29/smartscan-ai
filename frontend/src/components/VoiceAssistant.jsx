import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, Play, Pause, Square, Globe, Sparkles } from 'lucide-react';

export default function VoiceAssistant({ textToRead, productName, brand }) {
  const [isSupported, setIsSupported] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [language, setLanguage] = useState('en'); // 'en' | 'hi'
  const [rate, setRate] = useState(1);
  const [voices, setVoices] = useState([]);
  const utteranceRef = useRef(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      setIsSupported(true);
      const updateVoices = () => {
        const available = window.speechSynthesis.getVoices();
        setVoices(available);
      };
      updateVoices();
      window.speechSynthesis.onvoiceschanged = updateVoices;
    }
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const getSpokenScript = (lang) => {
    if (lang === 'hi') {
      return `यह उत्पाद ${brand || 'कंपनी'} का ${productName || 'सामग्री'} है। ${textToRead || ''}`;
    }
    return `Product details for ${productName} by ${brand || 'Brand'}. ${textToRead || ''}`;
  };

  const handleSpeak = () => {
    if (!isSupported) return;

    if (isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
      setIsSpeaking(true);
      return;
    }

    window.speechSynthesis.cancel();

    const script = getSpokenScript(language);
    const utterance = new SpeechSynthesisUtterance(script);
    utteranceRef.current = utterance;

    // Set language and match best voice
    if (language === 'hi') {
      utterance.lang = 'hi-IN';
      const hiVoice = voices.find(v => v.lang.includes('hi') || v.name.includes('Hindi'));
      if (hiVoice) utterance.voice = hiVoice;
    } else {
      utterance.lang = 'en-US';
      const enVoice = voices.find(v => (v.lang === 'en-US' || v.lang === 'en-GB') && v.name.includes('Google') || v.name.includes('Natural')) 
                   || voices.find(v => v.lang.startsWith('en'));
      if (enVoice) utterance.voice = enVoice;
    }

    utterance.rate = rate;
    utterance.pitch = 1.0;

    utterance.onstart = () => {
      setIsSpeaking(true);
      setIsPaused(false);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      setIsPaused(false);
    };

    utterance.onerror = (e) => {
      console.error('Speech error:', e);
      setIsSpeaking(false);
      setIsPaused(false);
    };

    window.speechSynthesis.speak(utterance);
  };

  const handlePause = () => {
    if (!isSupported) return;
    if (isSpeaking && !isPaused) {
      window.speechSynthesis.pause();
      setIsPaused(true);
    }
  };

  const handleStop = () => {
    if (!isSupported) return;
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
    setIsPaused(false);
  };

  if (!isSupported) {
    return (
      <div style={{ padding: '12px', borderRadius: '10px', background: 'rgba(255,255,255,0.05)', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
        <VolumeX size={16} style={{ display: 'inline', marginRight: '6px' }} />
        Speech synthesis is not supported by your current browser.
      </div>
    );
  }

  return (
    <div className="glass-panel" style={{
      padding: '18px 24px',
      borderRadius: '16px',
      background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.7) 0%, rgba(15, 23, 42, 0.8) 100%)',
      border: '1px solid rgba(129, 140, 248, 0.25)',
      boxShadow: '0 8px 25px -5px rgba(0,0,0,0.4)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        
        {/* Left: Info & Waveform */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '10px',
            background: isSpeaking ? 'rgba(56, 189, 248, 0.2)' : 'rgba(255, 255, 255, 0.05)',
            border: isSpeaking ? '1px solid #38bdf8' : '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: isSpeaking ? '#38bdf8' : 'var(--text-muted)',
            transition: 'all 0.3s'
          }}>
            <Volume2 size={20} className={isSpeaking ? 'pulse-glow' : ''} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 600, color: '#fff' }}>Smart Voice Assistant</h4>
              {isSpeaking && (
                <span className="badge badge-verified" style={{ fontSize: '0.65rem' }}>
                  {language === 'hi' ? 'Speaking Hindi' : 'Speaking English'}
                </span>
              )}
            </div>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Listen to the AI product summary aloud in English or Hindi
            </p>
          </div>
        </div>

        {/* Center: Language Toggle (English / Hindi) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            onClick={() => {
              handleStop();
              setLanguage('en');
            }}
            style={{
              padding: '6px 14px',
              borderRadius: '8px',
              fontSize: '0.8rem',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: language === 'en' ? 'rgba(56, 189, 248, 0.2)' : 'rgba(255, 255, 255, 0.05)',
              border: language === 'en' ? '1px solid #38bdf8' : '1px solid var(--border-subtle)',
              color: language === 'en' ? '#38bdf8' : 'var(--text-muted)',
              transition: 'all 0.2s'
            }}
          >
            <Globe size={14} />
            English
          </button>
          <button
            onClick={() => {
              handleStop();
              setLanguage('hi');
            }}
            style={{
              padding: '6px 14px',
              borderRadius: '8px',
              fontSize: '0.8rem',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: language === 'hi' ? 'rgba(192, 132, 252, 0.2)' : 'rgba(255, 255, 255, 0.05)',
              border: language === 'hi' ? '1px solid #c084fc' : '1px solid var(--border-subtle)',
              color: language === 'hi' ? '#c084fc' : 'var(--text-muted)',
              transition: 'all 0.2s'
            }}
          >
            <Sparkles size={14} />
            हिंदी (Hindi)
          </button>
        </div>

        {/* Right: Audio Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {!isSpeaking || isPaused ? (
            <button
              onClick={handleSpeak}
              className="btn-primary"
              style={{ padding: '8px 18px', fontSize: '0.85rem' }}
              title={isPaused ? "Resume Audio" : "Listen to Product Description"}
            >
              <Play size={16} fill="currentColor" />
              {isPaused ? 'Resume' : 'Listen'}
            </button>
          ) : (
            <button
              onClick={handlePause}
              className="btn-secondary"
              style={{ padding: '8px 16px', fontSize: '0.85rem', color: '#fbbf24' }}
              title="Pause Audio"
            >
              <Pause size={16} />
              Pause
            </button>
          )}

          {(isSpeaking || isPaused) && (
            <button
              onClick={handleStop}
              className="btn-secondary"
              style={{ padding: '8px 14px', fontSize: '0.85rem', color: '#f43f5e' }}
              title="Stop Audio"
            >
              <Square size={14} fill="currentColor" />
              Stop
            </button>
          )}

          {/* Speed Selector */}
          <select
            value={rate}
            onChange={(e) => setRate(parseFloat(e.target.value))}
            style={{
              background: 'rgba(15, 23, 42, 0.8)',
              color: 'var(--text-main)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '8px',
              padding: '6px 8px',
              fontSize: '0.78rem',
              outline: 'none',
              cursor: 'pointer'
            }}
            title="Speech Speed"
          >
            <option value="0.8">0.8x</option>
            <option value="1">1.0x</option>
            <option value="1.2">1.2x</option>
          </select>
        </div>
      </div>

      {/* Animated Sound Waves when speaking */}
      {isSpeaking && !isPaused && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '14px', height: '16px' }}>
          {[40, 80, 50, 100, 60, 90, 45, 85, 65, 95, 55, 75, 45, 80, 60].map((h, i) => (
            <div
              key={i}
              style={{
                flex: 1,
                background: 'linear-gradient(to top, #0284c7, #38bdf8)',
                borderRadius: '2px',
                height: `${h}%`,
                animation: `pulseGlow 0.8s infinite ease-in-out ${i * 0.05}s`
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
