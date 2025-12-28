import React, { useState, useRef, useEffect, useCallback } from 'react';
import BeforeAfterSlider from './BeforeAfterSlider';

interface ZoomModalProps {
  src: string;
  originalSrc?: string;
  onClose: () => void;
}

const ZoomModal: React.FC<ZoomModalProps> = ({ src, originalSrc, onClose }) => {
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const startPos = useRef({ x: 0, y: 0 });

  // Escape-Key zum Schließen
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Mausrad-Zoom
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const zoomSpeed = 0.005;
    const delta = -e.deltaY;
    const newScale = Math.min(Math.max(1, scale + delta * zoomSpeed), 10);
    setScale(newScale);
    
    // Wenn wir zurück auf 1x zoomen, zentrieren wir das Bild wieder
    if (newScale === 1) {
        setPosition({ x: 0, y: 0 });
    }
  };

  // Dragging-Logik
  const handleMouseDown = (e: React.MouseEvent) => {
    if (scale <= 1) return;
    setIsDragging(true);
    startPos.current = { x: e.clientX - position.x, y: e.clientY - position.y };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPosition({
      x: e.clientX - startPos.current.x,
      y: e.clientY - startPos.current.y
    });
  };

  const handleMouseUp = () => setIsDragging(false);

  return (
    <div className="fixed inset-0 bg-black/98 z-[200] flex items-center justify-center overflow-hidden touch-none" onClick={onClose}>
      
      {/* Zoom Container */}
      <div 
        ref={containerRef}
        className="relative w-full h-full flex items-center justify-center transition-cursor duration-200"
        style={{ cursor: isDragging ? 'grabbing' : scale > 1 ? 'grab' : 'zoom-in' }}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onClick={(e) => e.stopPropagation()}
      >
        <div 
          style={{ 
            transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
            transition: isDragging ? 'none' : 'transform 0.1s ease-out',
            width: '90vw',
            height: '90vh'
          }}
        >
          {originalSrc ? (
            <BeforeAfterSlider 
              originalUrl={originalSrc} 
              generatedUrl={src} 
              className="w-full h-full"
              interactionMode="handle"
            />
          ) : (
            <img src={src} alt="Zoom View" className="w-full h-full object-contain select-none pointer-events-none" />
          )}
        </div>
      </div>

      {/* Top Controls */}
      <div className="absolute top-8 left-8 flex items-center gap-6 z-[210]">
         <div className="flex flex-col">
            <span className="text-[10px] font-black tracking-[0.4em] text-indigo-500 uppercase">Studio Zoom</span>
            <span className="text-2xl font-black tracking-tighter">LUPE x{scale.toFixed(1)}</span>
         </div>
      </div>

      <div className="absolute top-8 right-8 flex gap-3 z-[210]">
        <button 
          onClick={() => { setScale(1); setPosition({ x: 0, y: 0 }); }} 
          className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-[10px] font-black tracking-widest transition-all"
        >
          RESET
        </button>
        <button 
          onClick={onClose}
          className="p-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-all"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Navigation Help */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4 bg-white/5 backdrop-blur-xl border border-white/10 px-8 py-3 rounded-2xl z-[210]">
        <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></div>
            <span className="text-[9px] font-bold tracking-[0.2em] text-gray-400 uppercase">Scroll: Zoom</span>
        </div>
        <div className="w-[1px] h-3 bg-white/10"></div>
        <div className="flex items-center gap-2">
            <span className="text-[9px] font-bold tracking-[0.2em] text-gray-400 uppercase">Drag: Panning</span>
        </div>
        <div className="w-[1px] h-3 bg-white/10"></div>
        <div className="flex items-center gap-2">
            <span className="text-[9px] font-bold tracking-[0.2em] text-gray-400 uppercase">Esc: Schließen</span>
        </div>
      </div>

    </div>
  );
};

export default ZoomModal;