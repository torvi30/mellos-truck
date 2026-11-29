import React, { useState, useRef, useCallback, useEffect } from 'react';

export interface BeforeAfterSliderProps {
  beforeImage: string;
  afterImage: string;
  beforeLabel?: string;
  afterLabel?: string;
  aspectRatio?: string;
  className?: string;
}

export const BeforeAfterSlider: React.FC<BeforeAfterSliderProps> = ({
  beforeImage,
  afterImage,
  beforeLabel = 'ANTES (Llegada al taller)',
  afterLabel = 'DESPUÉS (Personalizado)',
  aspectRatio = '16/9',
  className = '',
}) => {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const [mode, setMode] = useState<'slider' | 'after' | 'before'>('slider');
  const [imagesLoaded, setImagesLoaded] = useState({ before: false, after: false });
  const containerRef = useRef<HTMLDivElement>(null);
  const rafId = useRef<number | null>(null);

  const updatePosition = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    let percentage = (x / rect.width) * 100;
    if (percentage < 0) percentage = 0;
    if (percentage > 100) percentage = 100;

    if (rafId.current) cancelAnimationFrame(rafId.current);
    rafId.current = requestAnimationFrame(() => {
      setSliderPosition(percentage);
    });
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}
    updatePosition(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updatePosition(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {}
  };

  useEffect(() => {
    return () => {
      if (rafId.current) cancelAnimationFrame(rafId.current);
    };
  }, []);

  const allLoaded = imagesLoaded.before && imagesLoaded.after;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '100%' }}>
      {/* Mode Selector */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '8px',
          background: 'rgba(16, 20, 28, 0.7)',
          padding: '6px 12px',
          borderRadius: '10px',
          border: '1px solid rgba(255, 255, 255, 0.08)',
        }}
      >
        <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 800, letterSpacing: '0.05em' }}>
          COMPARATIVA DE TRANSFORMACIÓN:
        </span>
        <div style={{ display: 'flex', gap: '6px' }}>
          <button
            type="button"
            onClick={() => setMode('after')}
            style={{
              background: mode === 'after' ? 'linear-gradient(135deg, #f59e0b, #d97706)' : '#141722',
              color: mode === 'after' ? '#000' : '#cbd5e1',
              border: mode === 'after' ? '1px solid #f59e0b' : '1px solid #283244',
              padding: '5px 12px',
              borderRadius: '6px',
              fontSize: '0.76rem',
              fontWeight: 800,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
          >
            ⚡ Solo Después
          </button>
          <button
            type="button"
            onClick={() => setMode('before')}
            style={{
              background: mode === 'before' ? '#242c3d' : '#141722',
              color: mode === 'before' ? '#f1f5f9' : '#cbd5e1',
              border: mode === 'before' ? '1px solid #475569' : '1px solid #283244',
              padding: '5px 12px',
              borderRadius: '6px',
              fontSize: '0.76rem',
              fontWeight: 800,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
          >
            🛠️ Solo Antes
          </button>
          <button
            type="button"
            onClick={() => setMode('slider')}
            style={{
              background: mode === 'slider' ? '#242c3d' : '#141722',
              color: mode === 'slider' ? '#fbbf24' : '#cbd5e1',
              border: mode === 'slider' ? '1px solid rgba(245, 158, 11, 0.5)' : '1px solid #283244',
              padding: '5px 12px',
              borderRadius: '6px',
              fontSize: '0.76rem',
              fontWeight: 800,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
          >
            🔄 Deslizador
          </button>
        </div>
      </div>

      {/* Visual Canvas */}
      <div
        ref={containerRef}
        role="slider"
        aria-valuenow={Math.round(sliderPosition)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Comparativa de antes y después"
        tabIndex={0}
        onPointerDown={mode === 'slider' ? handlePointerDown : undefined}
        onPointerMove={mode === 'slider' ? handlePointerMove : undefined}
        onPointerUp={mode === 'slider' ? handlePointerUp : undefined}
        onPointerCancel={mode === 'slider' ? handlePointerUp : undefined}
        className={`before-after-container ${className}`}
        style={{
          position: 'relative',
          width: '100%',
          aspectRatio,
          maxHeight: '560px',
          overflow: 'hidden',
          borderRadius: '16px',
          border: '1.5px solid rgba(245, 158, 11, 0.35)',
          boxShadow: '0 20px 50px rgba(0,0,0,0.85), 0 0 30px rgba(245, 158, 11, 0.08)',
          backgroundColor: '#0a0c10',
          touchAction: 'none',
          userSelect: 'none',
          cursor: mode === 'slider' ? (isDragging ? 'ew-resize' : 'grab') : 'default',
        }}
      >
        {/* Loading placeholder */}
        {!allLoaded && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 30,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: '#0d1016',
              color: '#f59e0b',
              fontFamily: 'monospace',
              fontSize: '0.85rem',
              letterSpacing: '0.08em',
            }}
          >
            <span>CARGANDO ALTA RESOLUCIÓN 4K...</span>
          </div>
        )}

        {/* 1. BEFORE (Base) */}
        <img
          src={beforeImage}
          alt="Estado inicial del vehículo"
          decoding="async"
          loading="lazy"
          onLoad={() => setImagesLoaded((prev) => ({ ...prev, before: true }))}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            pointerEvents: 'none',
            display: mode === 'after' ? 'none' : 'block',
          }}
        />
        {mode !== 'after' && (
          <div
            style={{
              position: 'absolute',
              top: '16px',
              left: '16px',
              zIndex: 10,
              padding: '6px 14px',
              fontSize: '0.75rem',
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              borderRadius: '8px',
              backdropFilter: 'blur(12px)',
              background: 'rgba(0, 0, 0, 0.85)',
              color: '#cbd5e1',
              border: '1px solid #475569',
              boxShadow: '0 4px 15px rgba(0,0,0,0.6)',
              pointerEvents: 'none',
            }}
          >
            {beforeLabel}
          </div>
        )}

        {/* 2. AFTER (Top layer with clip-path) */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            clipPath:
              mode === 'after'
                ? 'none'
                : mode === 'before'
                ? 'inset(0 100% 0 0)'
                : `inset(0 calc(100% - ${sliderPosition}%) 0 0)`,
            WebkitClipPath:
              mode === 'after'
                ? 'none'
                : mode === 'before'
                ? 'inset(0 100% 0 0)'
                : `inset(0 calc(100% - ${sliderPosition}%) 0 0)`,
            willChange: 'clip-path',
            display: mode === 'before' ? 'none' : 'block',
          }}
        >
          <img
            src={afterImage}
            alt="Vehículo personalizado"
            decoding="async"
            loading="lazy"
            onLoad={() => setImagesLoaded((prev) => ({ ...prev, after: true }))}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: '16px',
              right: '16px',
              zIndex: 10,
              padding: '6px 14px',
              fontSize: '0.75rem',
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              borderRadius: '8px',
              backdropFilter: 'blur(12px)',
              background: 'rgba(245, 158, 11, 0.9)',
              color: '#07080b',
              boxShadow: '0 4px 15px rgba(245, 158, 11, 0.4)',
              pointerEvents: 'none',
            }}
          >
            {afterLabel}
          </div>
        </div>

        {/* 3. Slider Handle Bar */}
        {mode === 'slider' && (
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: `${sliderPosition}%`,
              transform: 'translateX(-50%)',
              zIndex: 20,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                flex: 1,
                width: '3px',
                background: 'linear-gradient(to bottom, #fbbf24, #f59e0b, #d97706)',
                boxShadow: '0 0 12px rgba(245, 158, 11, 0.9)',
              }}
            />
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                background: '#07080b',
                border: '2.5px solid #f59e0b',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 0 20px rgba(245, 158, 11, 0.6), 0 8px 24px rgba(0,0,0,0.9)',
                transition: 'transform 0.1s ease',
                transform: isDragging ? 'scale(1.15)' : 'scale(1)',
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6" />
                <polyline points="9 18 3 12 9 6" />
              </svg>
            </div>
            <div
              style={{
                flex: 1,
                width: '3px',
                background: 'linear-gradient(to top, #fbbf24, #f59e0b, #d97706)',
                boxShadow: '0 0 12px rgba(245, 158, 11, 0.9)',
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default BeforeAfterSlider;
