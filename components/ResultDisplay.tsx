import React from 'react';
import type { BatchResult } from '../types';
import BeforeAfterSlider from './BeforeAfterSlider';

interface ResultDisplayProps {
  results: BatchResult[];
  onImageClick: (url: string, originalUrl?: string) => void;
  onUseResultAsSource: (index: number) => void;
  onSaveClick: (url: string, originalFileName: string) => void;
  onRetry: (index: number) => void;
}

const ResultItem: React.FC<{ 
    item: BatchResult, index: number, onImageClick: (url: string, originalUrl?: string) => void,
    onUseResultAsSource: (index: number) => void, onSaveClick: (url: string, originalFileName: string) => void;
    onRetry: (index: number) => void;
}> = ({ item, index, onImageClick, onUseResultAsSource, onSaveClick, onRetry }) => {
    const { originalUrl, originalFileName, result, error } = item;

    const handleReport = () => {
        const subject = encodeURIComponent(`Bug Report: ${originalFileName}`);
        const body = encodeURIComponent(`
Fehlerbericht für Muse & Makeup AI
------------------------------------------------
Datei: ${originalFileName}
Zeit: ${new Date().toLocaleString()}
Fehlermeldung: ${error}

Beschreibung (Bitte hier Details ergänzen):
[Was hast du versucht zu tun?]
        `);
        window.location.href = `mailto:dev-support@musemakeup.ai?subject=${subject}&body=${body}`;
    };
    
    return (
        <div className="bg-white/5 rounded-3xl overflow-hidden border border-white/5 shadow-2xl group transition-all hover:border-white/10">
            <div className="p-4 border-b border-white/5 flex justify-between items-center bg-black/20">
                <div className="flex flex-col">
                    <span className="text-[9px] font-black tracking-widest text-indigo-500 uppercase">Frame {index + 1}</span>
                    <span className="text-xs font-bold truncate max-w-[150px] sm:max-w-[200px] text-white/70">{originalFileName}</span>
                </div>
                <div className="flex gap-2">
                     {result?.type === 'image' && (
                        <>
                            <button onClick={() => onUseResultAsSource(index)} className="px-3 py-1.5 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 text-[9px] font-black uppercase tracking-widest rounded-lg transition-all border border-indigo-500/20">Re-Edit</button>
                            <button onClick={() => onSaveClick(result.content, originalFileName)} className="px-3 py-1.5 bg-white text-black text-[9px] font-black uppercase tracking-widest rounded-lg transition-all hover:bg-gray-200">Export</button>
                        </>
                    )}
                </div>
            </div>
            <div className="relative w-full aspect-[4/5] bg-black/40">
                {error ? (
                     <div className="absolute inset-0 flex items-center justify-center p-6 text-center bg-red-950/20 backdrop-blur-sm">
                        <div className="space-y-4 max-w-full">
                            <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center mx-auto border border-red-500/20 mb-2">
                                <svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                            </div>
                            <p className="text-red-300 text-xs font-medium leading-relaxed bg-red-900/20 p-3 rounded-lg border border-red-500/10 shadow-inner break-words">{error}</p>
                            <div className="flex flex-col sm:flex-row gap-2 justify-center pt-2">
                                <button onClick={() => onRetry(index)} className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-[10px] font-black tracking-widest transition-colors shadow-lg shadow-indigo-900/20">RETRY ENGINE</button>
                                <button onClick={handleReport} className="px-5 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 text-gray-400 hover:text-white rounded-xl text-[10px] font-black tracking-widest transition-colors">REPORT ISSUE</button>
                            </div>
                        </div>
                     </div>
                ) : result?.type === 'image' ? (
                     <div className="w-full h-full cursor-zoom-in" onClick={() => onImageClick(result.content, originalUrl)}>
                        <BeforeAfterSlider originalUrl={originalUrl} generatedUrl={result.content} className="w-full h-full" />
                     </div>
                ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <div className="relative">
                            <div className="w-12 h-12 border-2 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
                            <div className="absolute inset-0 flex items-center justify-center">
                                <div className="w-6 h-6 bg-indigo-500/20 rounded-full animate-ping"></div>
                            </div>
                        </div>
                        <span className="mt-4 text-[10px] font-black tracking-[0.3em] text-indigo-500 animate-pulse uppercase">Developing RAW...</span>
                    </div>
                )}
            </div>
        </div>
    );
};

const ResultDisplay: React.FC<ResultDisplayProps> = ({ results, onImageClick, onUseResultAsSource, onSaveClick, onRetry }) => {
  return (
    <div className="w-full h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-sm font-black tracking-[0.3em] text-white/40 uppercase italic">Contact Sheet</h2>
        <span className="text-[10px] font-mono text-gray-600">{results.length} SHOTS TOTAL</span>
      </div>
      <div className="flex-grow overflow-y-auto pr-2 custom-scrollbar">
        {results.length === 0 ? (
          <div className="h-[500px] flex flex-col items-center justify-center text-center opacity-20 grayscale">
            <svg className="w-20 h-20 mb-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
            <p className="text-xs font-black tracking-widest">WAITING FOR INPUT</p>
          </div>
        ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-10">
                {results.map((item, index) => <ResultItem key={`${item.originalUrl}-${index}`} item={item} index={index} onImageClick={onImageClick} onUseResultAsSource={onUseResultAsSource} onSaveClick={onSaveClick} onRetry={onRetry} />)}
            </div>
        )}
      </div>
    </div>
  );
};
export default ResultDisplay;