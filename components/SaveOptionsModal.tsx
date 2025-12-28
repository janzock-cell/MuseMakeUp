import React, { useState, useCallback, useEffect } from 'react';
import Spinner from './Spinner';

interface SaveOptionsModalProps {
  data: { url: string; originalFileName: string; };
  onClose: () => void;
}

const SaveOptionsModal: React.FC<SaveOptionsModalProps> = ({ data, onClose }) => {
  const [format, setFormat] = useState<'jpeg' | 'png' | 'webp'>('webp');
  const [quality, setQuality] = useState(85);
  const [isDownloading, setIsDownloading] = useState(false);
  const [estimatedSize, setEstimatedSize] = useState<string>('Berechne...');
  const [sizeColor, setSizeColor] = useState('text-gray-400');

  const getSanitizedFileName = (fileName: string) => {
    const nameWithoutExt = fileName.substring(0, fileName.lastIndexOf('.')) || fileName;
    return `edited-${nameWithoutExt.replace(/[^a-z0-9]/gi, '_').toLowerCase()}`;
  };

  // Live calculation of file size
  useEffect(() => {
    const calculateSize = async () => {
        try {
            const image = new Image();
            image.src = data.url;
            await new Promise((resolve) => { image.onload = resolve; });

            const canvas = document.createElement('canvas');
            canvas.width = image.width;
            canvas.height = image.height;
            const ctx = canvas.getContext('2d');
            if (ctx) {
                ctx.drawImage(image, 0, 0);
                const qualityParam = format === 'png' ? undefined : quality / 100;
                const dataUrl = canvas.toDataURL(`image/${format}`, qualityParam);
                
                // Calculate rough size from base64 string length
                // 4 chars = 3 bytes
                const head = `data:image/${format};base64,`;
                const sizeInBytes = Math.round((dataUrl.length - head.length) * 3 / 4);
                
                const mb = sizeInBytes / (1024 * 1024);
                const kb = sizeInBytes / 1024;
                
                if (mb > 1) {
                    setEstimatedSize(`${mb.toFixed(2)} MB`);
                    setSizeColor(mb > 2.5 ? 'text-red-400' : 'text-yellow-400');
                } else {
                    setEstimatedSize(`${Math.round(kb)} KB`);
                    setSizeColor('text-green-400');
                }
            }
        } catch (e) {
            setEstimatedSize('Unbekannt');
        }
    };
    
    const timeout = setTimeout(calculateSize, 200); // Debounce
    return () => clearTimeout(timeout);
  }, [data.url, format, quality]);

  const handleDownload = useCallback(async () => {
    setIsDownloading(true);
    const fileName = `${getSanitizedFileName(data.originalFileName)}.${format}`;
    try {
      const image = new Image();
      image.src = data.url;
      image.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = image.width;
          canvas.height = image.height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(image, 0, 0);
            const qualityParam = format === 'png' ? undefined : quality / 100;
            const dataUrl = canvas.toDataURL(`image/${format}`, qualityParam);
            const link = document.createElement('a');
            link.href = dataUrl;
            link.download = fileName;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
          }
      };
    } catch (error) { console.error(error); } 
    finally { setTimeout(() => { setIsDownloading(false); onClose(); }, 300); }
  }, [data, format, quality, onClose]);

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-gray-800 text-white rounded-2xl shadow-xl w-full max-w-md p-6 border border-gray-700" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-100 flex items-center gap-2">
            <svg className="w-5 h-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
            Bild speichern
          </h2>
          <button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:bg-gray-700 hover:text-white transition-colors"><svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg></button>
        </div>
        
        <div className="mb-6 relative rounded-lg overflow-hidden border border-gray-700 bg-gray-900/50">
            <img src={data.url} alt="Preview" className="w-full h-auto max-h-56 object-contain" />
            <div className="absolute bottom-2 right-2 bg-black/70 backdrop-blur text-xs px-2 py-1 rounded font-mono border border-white/10">
                Größe: <span className={sizeColor}>{estimatedSize}</span>
            </div>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Format</label>
            <div className="grid grid-cols-3 gap-2">
              <button onClick={() => setFormat('jpeg')} className={`w-full py-2 px-2 rounded-lg text-xs font-bold transition-all border ${format === 'jpeg' ? 'bg-indigo-600 text-white border-indigo-500 shadow-lg shadow-indigo-900/20' : 'bg-gray-700 text-gray-300 border-gray-600 hover:bg-gray-600'}`}>JPEG</button>
              <button onClick={() => setFormat('webp')} className={`w-full py-2 px-2 rounded-lg text-xs font-bold transition-all border ${format === 'webp' ? 'bg-indigo-600 text-white border-indigo-500 shadow-lg shadow-indigo-900/20' : 'bg-gray-700 text-gray-300 border-gray-600 hover:bg-gray-600'}`}>WEBP <span className="text-[9px] opacity-70 block font-normal">(Optimum)</span></button>
              <button onClick={() => setFormat('png')} className={`w-full py-2 px-2 rounded-lg text-xs font-bold transition-all border ${format === 'png' ? 'bg-indigo-600 text-white border-indigo-500 shadow-lg shadow-indigo-900/20' : 'bg-gray-700 text-gray-300 border-gray-600 hover:bg-gray-600'}`}>PNG</button>
            </div>
          </div>
          
          {(format === 'jpeg' || format === 'webp') && (
            <div className="bg-gray-900/30 p-4 rounded-xl border border-gray-700/50">
              <label className="flex justify-between text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">
                  <span>Komprimierung</span>
                  <span className="text-indigo-400">{quality}%</span>
              </label>
              <input 
                type="range" 
                min="10" 
                max="100" 
                value={quality} 
                onChange={(e) => setQuality(parseInt(e.target.value, 10))} 
                className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-indigo-500 hover:accent-indigo-400" 
              />
              <div className="flex justify-between text-[10px] text-gray-500 mt-2 font-mono">
                  <span>Klein</span>
                  <span>Balance</span>
                  <span>Qualität</span>
              </div>
            </div>
          )}
        </div>
        
        <div className="mt-8 flex justify-end gap-3 pt-4 border-t border-gray-700">
            <button onClick={onClose} className="px-5 py-2.5 text-xs font-bold uppercase tracking-widest text-gray-400 hover:text-white transition-colors">Abbrechen</button>
            <button onClick={handleDownload} disabled={isDownloading} className="px-6 py-2.5 flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-widest text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl transition-all shadow-lg hover:shadow-indigo-500/20 border border-indigo-500/50">
              {isDownloading ? <Spinner/> : 'Download'}
            </button>
        </div>
      </div>
    </div>
  );
};
export default SaveOptionsModal;