import React from 'react';

interface HelpModalProps {
  onClose: () => void;
}

const HelpModal: React.FC<HelpModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 bg-black/90 z-[300] flex items-center justify-center p-4 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-gray-900 border border-white/10 rounded-3xl max-w-2xl w-full max-h-[85vh] overflow-y-auto custom-scrollbar shadow-2xl animate-fade-in" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="sticky top-0 bg-gray-900/95 backdrop-blur border-b border-white/10 p-6 flex justify-between items-center z-10">
           <h2 className="text-xl md:text-2xl font-black tracking-tighter text-white flex items-center gap-3">
             <span className="text-indigo-500">?</span> STUDIO GUIDE
           </h2>
           <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
             <svg className="w-6 h-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
           </button>
        </div>
        
        <div className="p-6 space-y-8">
           {/* Section 1: Identity Lock */}
           <section>
             <h3 className="text-md font-bold text-indigo-400 mb-3 flex items-center gap-2 uppercase tracking-widest">
               <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
               Identity Lock v2.1
             </h3>
             <p className="text-gray-300 text-sm leading-relaxed mb-4">
               Unsere AI-Engine ist darauf trainiert, die <strong>Gesichtszüge, Augenform und Identität</strong> der Person zu 100% zu bewahren. 
               Egal welches Preset du wählst – du bleibst du. 
             </p>
             <ul className="space-y-2 text-xs md:text-sm text-gray-400 list-disc list-inside bg-white/5 p-4 rounded-xl border border-white/5">
               <li><strong className="text-gray-300">Keine Hände:</strong> Vermeide Hände im Gesicht (diese können die KI verwirren).</li>
               <li><strong className="text-gray-300">Blickwinkel:</strong> Frontale Portraits oder leichte Halbprofile funktionieren am besten.</li>
               <li><strong className="text-gray-300">Qualität:</strong> Gute Beleuchtung im Originalbild sorgt für realistischere Ergebnisse.</li>
             </ul>
           </section>

           {/* Section 2: Workflow */}
           <section>
             <h3 className="text-md font-bold text-indigo-400 mb-3 flex items-center gap-2 uppercase tracking-widest">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>
                Workflow Tips
             </h3>
             <div className="grid md:grid-cols-2 gap-4">
               <div className="bg-black/40 p-4 rounded-xl border border-white/5 hover:border-indigo-500/30 transition-colors">
                 <h4 className="font-bold text-[10px] uppercase tracking-widest mb-2 text-white/70">1. Presets nutzen</h4>
                 <p className="text-xs text-gray-400 leading-relaxed">Starte mit einem Preset (z.B. "Urban" oder "People"), um eine Grundstimmung zu setzen. Du kannst den Text im Eingabefeld jederzeit anpassen.</p>
               </div>
               <div className="bg-black/40 p-4 rounded-xl border border-white/5 hover:border-indigo-500/30 transition-colors">
                 <h4 className="font-bold text-[10px] uppercase tracking-widest mb-2 text-white/70">2. Clothing Mode</h4>
                 <p className="text-xs text-gray-400 leading-relaxed">Nutze <strong>KEEP</strong>, um dein Outfit zu behalten. Schalte auf <strong>REPLACE</strong>, wenn du z.B. ein Fantasy-Kostüm oder einen Anzug tragen möchtest.</p>
               </div>
                <div className="bg-black/40 p-4 rounded-xl border border-white/5 hover:border-indigo-500/30 transition-colors">
                 <h4 className="font-bold text-[10px] uppercase tracking-widest mb-2 text-white/70">3. Makeup & Adjustments</h4>
                 <p className="text-xs text-gray-400 leading-relaxed">Diese Regler sind subtil. "Face Light" hilft oft bei dunklen Schatten. Makeup wird fotorealistisch aufgetragen.</p>
               </div>
                <div className="bg-black/40 p-4 rounded-xl border border-white/5 hover:border-indigo-500/30 transition-colors">
                 <h4 className="font-bold text-[10px] uppercase tracking-widest mb-2 text-white/70">4. Re-Edit</h4>
                 <p className="text-xs text-gray-400 leading-relaxed">Gefällt dir ein Ergebnis, aber du willst mehr Details? Klicke auf "Re-Edit", um das generierte Bild als neue Basis zu nutzen.</p>
               </div>
             </div>
           </section>

            {/* Section 3: Privacy */}
           <section className="border-t border-white/10 pt-6 mt-8">
             <div className="flex items-start gap-3 opacity-60">
                <svg className="w-5 h-5 text-gray-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                <div>
                     <h3 className="text-xs font-bold text-gray-400 mb-1 uppercase tracking-widest">Privacy Note</h3>
                     <p className="text-[10px] text-gray-500 leading-relaxed">
                       Bilder werden zur Verarbeitung kurzzeitig an Google Gemini gesendet. Es erfolgt keine dauerhafte Speicherung oder Training auf deinen Daten.
                     </p>
                </div>
             </div>
           </section>
        </div>
      </div>
    </div>
  );
};

export default HelpModal;