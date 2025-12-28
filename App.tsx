import React, { useState, useEffect } from 'react';
import ImageUploader from './components/ImageUploader';
import ResultDisplay from './components/ResultDisplay';
import Spinner from './components/Spinner';
import ZoomModal from './components/ZoomModal';
import SaveOptionsModal from './components/SaveOptionsModal';
import CropModal from './components/CropModal';
import HelpModal from './components/HelpModal';
import { editImage } from './services/geminiService';
import type { BatchResult } from './types';
import MakeupPanel, { MakeupState } from './components/MakeupPanel';
import AdjustmentPanel, { Adjustments } from './components/AdjustmentPanel';

// Die window.aistudio Deklaration wird nicht mehr benötigt, da der Key serverseitig ist.

const PRESET_CATEGORIES = {
  "URBAN": [
    { id: 'nyc_golden', label: 'NYC Golden Hour', prompt: 'Cinematic portrait in NYC during golden hour. Sunset reflections on glass skyscrapers, yellow taxi bokeh in the background. Warm, hazy, high-end street photography.' },
    { id: 'cyber_city', label: 'Cyber City', prompt: 'Neon-drenched cyberpunk city at night. Rain-slicked streets, glowing Kanji signage, futuristic outfit with fiber optics. Moody blue and magenta lighting.' },
    { id: 'moving_train', label: 'Moving Train', prompt: 'Inside a vintage moving train. Blurred landscape through the window. Warm interior cabin lighting, cinematic shadows, nostalgic atmosphere.' },
    { id: 'vintage_eckladen', label: 'Vintage Eckladen', prompt: 'Standing in front of a nostalgic German corner shop (Eckladen) at twilight. Warm glowing windows, retro advertisements, cobblestone street.' },
    { id: 'motorrad_gasse', label: 'Motorrad Gasse', prompt: 'Urban portrait in a narrow industrial alleyway next to a custom matte black motorcycle. Brick walls, grunge textures, cinematic rim lighting.' },
    { id: 'red_bokeh', label: 'Red Bokeh Street', prompt: 'Night portrait with intense red and orange bokeh from city traffic. Leather jacket, urban nightlife aesthetic, sharp focus on face.' },
    { id: 'dramatic_rain', label: 'Dramatic Rain', prompt: 'Standing in heavy rain under a glowing streetlamp at night. Wet skin and hair, raindrops visible in the air, cinematic emotional atmosphere.' },
    { id: 'scifi_lab', label: 'Sci-Fi Labor', prompt: 'Inside a high-tech science laboratory. Blue holographic interfaces, sterile surfaces, futuristic equipment, professional sci-fi look.' },
    { id: 'window_sunlight', label: 'Window Sunlight', prompt: 'Basking in strong diagonal sunlight streaming through a window. Geometric shadows on a white wall, minimalist and serene.' },
    { id: 'vintage_car', label: 'Vintage Car', prompt: 'Leaning against a classic 1960s chrome convertible on a coastal road. Summer breeze, vintage film grain, Kodak Portra aesthetic.' }
  ],
  "PEOPLE": [
    { id: 'kriegerin', label: 'Kriegerin', prompt: 'Epic fantasy warrior portrait. Intricate leather and fur armor, battle-worn textures, mountain peak background with storm clouds. Fierce expression.' },
    { id: 'aerztin', label: 'Ärztin', prompt: 'Professional medical portrait. White lab coat, stethoscope, modern clean clinic background. Trustworthy and professional lighting.' },
    { id: 'kellnerin', label: 'Kellnerin', prompt: 'Hard-working diner waitress with apron and name tag. Busy retro diner background with milkshakes and chrome. Authentic cinematic storytelling.' },
    { id: 'linkedin', label: 'LinkedIn Professional', prompt: 'High-end corporate headshot. Modern office background, business attire, soft flattering studio lighting. Perfect professional look.' },
    { id: 'detective', label: 'Neo-Noir Detektiv', prompt: 'Classic noir detective style. Fedora hat, trench coat, venetian blind shadows across the face. Moody, high-contrast black and white.' },
    { id: 'waitress_mom', label: 'Mutter & Kellnerin', prompt: 'Real-life storytelling: A tired but strong mother working as a waitress. Authentic emotions, kitchen background, photorealistic.' },
    { id: 'vogue', label: 'Vogue Studio', prompt: 'High-fashion editorial for Vogue. Minimalist studio, cream-colored designer suit, sharp lighting, haute couture aesthetic.' },
    { id: 'opera_glamour', label: 'Opera Glamour', prompt: 'Opulent opera house foyer. Evening gown, long gloves, sparkling chandeliers, luxury atmosphere.' }
  ],
  "DREAM": [
    { id: 'fishbowl', label: 'Fishbowl Surreal', prompt: 'Surreal image: Subject is swimming inside a giant crystal-clear fishbowl on a wooden table. Giant goldfish, light refractions, hyper-realistic.' },
    { id: 'blumenhaar', label: 'Blumenhaar', prompt: 'Artistic portrait where the hair is made of a blooming garden of roses and peonies. Butterflies, soft pastel colors, dreamlike.' },
    { id: 'underwater_shark', label: 'Underwater Shark', prompt: 'Submerged in deep blue ocean water. A large, majestic shark swims calmly in the background. Cinematic light rays from above.' },
    { id: 'dreamer', label: 'Versunkener Träumer', prompt: 'Ethereal underwater dream. Flowing fabrics, closed eyes, bubbles, glowing particles. Serene and magical.' },
    { id: 'popout', label: 'Pop-out-Effekt', prompt: 'Subject is stepping out of a smartphone screen into reality. 3D depth effect, creative and modern.' },
    { id: 'turtle', label: 'Schildkröte Traum', prompt: 'Underwater encounter with a giant sea turtle. Eye contact, mystical blue-green tones, peaceful vibe.' },
    { id: 'serpents', label: 'Surreal Serpents', prompt: 'High-fashion surrealism. Iridescent snakes coiling around the subject in still water. 8K detail.' },
    { id: 'magical', label: 'Magische Atmosphäre', prompt: 'Enchanted forest at night. Floating glowing orbs, mystical fog, ethereal light, high fantasy style.' }
  ],
  "GOTHIC": [
    { id: 'dracula', label: 'Dracula Braut', prompt: 'Gothic vampire bride. Black lace dress, subtle fangs, red wine lips, candlelight in a dark castle chamber.' },
    { id: 'stitched', label: 'Stitched Doll', prompt: 'Horror-fantasy. Pale skin with large black Frankenstein-style stitches. Blue lighting, eerie doll-like expression.' },
    { id: 'cathedral', label: 'Gothic Cathedral', prompt: 'Standing in a grand gothic cathedral. Moonlight through stained glass, dark shadows but face is softly illuminated, epic architecture.' },
    { id: 'black_widow', label: 'Black Widow', prompt: 'Noir widow aesthetic. Black veil (face visible through veil), dark elegant lace, dramatic lighting, mysterious and mournful.' },
    { id: 'slasher', label: 'Slasher Mask Mystery', prompt: 'Halloween horror scene. The subject is UNMASKED and looks terrified. A masked slasher figure looms in the dark background. Suspenseful and creepy.' },
    { id: 'y2k_horror', label: 'Halloween Retro (Y2K)', prompt: '70s/90s retro horror vibe. Vintage kitchen, grain, Michael Myers in the background. Subject is unmasked, suspenseful movie still.' },
    { id: 'royalty', label: 'Gothic Royalty', prompt: 'Dark queen in a velvet gown with silver embroidery. Throne room, torches, powerful gothic aesthetic.' },
    { id: 'silver_hair', label: 'Gothic Silberhaar', prompt: 'Silver hair, dark gothic choker, ruined cathedral background. Moonlight and deep shadows.' }
  ],
  "VIBES": [
    { id: 'pink', label: 'Pink World', prompt: 'Monochromatic pink aesthetic. Everything from lighting to outfit is in shades of pink. Barbie-core high fashion.' },
    { id: 'prisma', label: 'Prisma & Light Leaks', prompt: 'Creative portrait with rainbow light leaks and prism refractions. Dreamy, artistic, and vibrant.' },
    { id: 'studio_rg', label: 'Studio Rot/Grün', prompt: 'High-contrast studio lighting using red and green gels. Bold shadows, experimental art photography.' },
    { id: 'grunge', label: 'Grunge Style', prompt: '90s grunge aesthetic. Flannel, messy hair, industrial background, film grain, desaturated tones.' },
    { id: 'retro_90s', label: 'Retro 90s Flair', prompt: 'Nostalgic 90s portrait. Flash photography, disposable camera look, baggy clothes, urban playground background.' },
    { id: 'gold_god', label: 'Golden Hour God', prompt: 'Intense backlit portrait at sunset. Golden halo around hair, warm skin tones, epic lens flare.' },
    { id: 'hairstyles', label: 'Hairstyles', prompt: 'High-end hair salon photography. Perfect voluminous hair, professional styling, soft studio beauty light.' },
    { id: 'bling', label: 'Bling Bling', prompt: 'Luxury and sparkles. Gold dress, diamonds, paparazzi flashes, red carpet opulence.' },
    { id: 'bw_power', label: 'S/W Studio Power', prompt: 'Powerful black and white portrait. Strong shadows, sharp features, timeless professional look.' },
    { id: 'american', label: 'American Beauty', prompt: 'Vintage pin-up style. Red dress, classic truck, sunny meadow, 1950s cinematic look.' },
    { id: 'minimalist', label: 'Design Studio', prompt: 'Clean minimalist design studio. White walls, soft natural light, modern artistic profile.' }
  ]
};

interface ImageItem { file: File | null; url: string; name: string; }
interface ZoomedImageState { src: string; originalSrc?: string; }
type ControlTab = 'presets' | 'makeup' | 'adjustments';

const initialMakeupState: MakeupState = {
  lashes: '', eyeliner: '', lipstick: '', eyeshadow: '', blush: '', skin: ''
};
const initialAdjustmentsState: Adjustments = {
  brightness: 0, contrast: 0, saturation: 0, vibrance: 0,
  structure: 0, faceLight: 0, dodge: 0, burn: 0
};

const App: React.FC = () => {
  const [images, setImages] = useState<ImageItem[]>([]);
  const [prompt, setPrompt] = useState('');
  const [keepClothing, setKeepClothing] = useState(true);
  const [results, setResults] = useState<BatchResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [zoomedImage, setZoomedImage] = useState<ZoomedImageState | null>(null);
  const [saveModalData, setSaveModalData] = useState<{ url: string; originalFileName: string } | null>(null);
  const [imageToCrop, setImageToCrop] = useState<{ url: string; index: number; fileName: string } | null>(null);
  const [showHelp, setShowHelp] = useState(false);
  
  // Status für einklappbare Mobile-Elemente
  const [mobileUploadOpen, setMobileUploadOpen] = useState(true);
  const [mobileControlsOpen, setMobileControlsOpen] = useState(true);
  
  const [activePresetTab, setActivePresetTab] = useState<string>("URBAN");
  const [activeControlTab, setActiveControlTab] = useState<ControlTab>('presets');
  const [makeup, setMakeup] = useState<MakeupState>(initialMakeupState);
  const [adjustments, setAdjustments] = useState<Adjustments>(initialAdjustmentsState);

  const handleImagesSelect = (files: File[]) => {
    const newItems = files.map(file => ({ file, url: URL.createObjectURL(file), name: file.name }));
    setImages(prev => [...prev, ...newItems]);
  };

  const handleSingleRetry = async (index: number) => {
    if (images.length <= index) return;

    setResults(prev => {
        const n = [...prev];
        n[index] = { ...n[index], error: null, result: null };
        return n;
    });

    try {
        const item = images[index];
        const input = item.file || item.url;
        const res = await editImage(input, prompt, keepClothing, makeup, adjustments);
        setResults(prev => {
          const n = [...prev];
          n[index] = { ...n[index], result: { type: 'image', content: res } };
          return n;
        });
    } catch (e: any) {
        setResults(prev => {
          const n = [...prev];
          n[index] = { ...n[index], error: e.message };
          return n;
        });
    }
  };

  const handleSubmit = async () => {
    if (images.length === 0) {
      // Kleiner Hinweis, falls keine Bilder da sind
      const btn = document.getElementById('develop-button');
      if (btn) {
        btn.classList.add('animate-head-shake');
        setTimeout(() => btn.classList.remove('animate-head-shake'), 500);
      }
      return;
    }
    
    // Auf Mobilgeräten: Kontrollen nach Start der Generierung einklappen, um Ergebnisse zu zeigen
    if (window.innerWidth < 1024) {
        setMobileControlsOpen(false);
    }
    
    setIsLoading(true); setError(null);
    setResults(images.map(img => ({ originalUrl: img.url, originalFileName: img.name, result: null, error: null })));

    for (let i = 0; i < images.length; i++) {
      try {
        const input = images[i].file || images[i].url;
        const res = await editImage(input, prompt, keepClothing, makeup, adjustments);
        setResults(prev => {
          const n = [...prev];
          n[i] = { ...n[i], result: { type: 'image', content: res } };
          return n;
        });
      } catch (e: any) {
        setResults(prev => {
          const n = [...prev];
          n[i] = { ...n[i], error: e.message };
          return n;
        });
      }
    }
    setIsLoading(false);
  };
  
  const TabButton: React.FC<{ tab: ControlTab; label: string }> = ({ tab, label }) => {
    const isActive = activeControlTab === tab;
    return (
      <button 
        onClick={() => setActiveControlTab(tab)}
        className={`px-4 py-2 text-[10px] font-black tracking-widest rounded-lg transition-all whitespace-nowrap ${isActive ? 'bg-white text-black shadow-[0_0_15px_rgba(255,255,255,0.2)]' : 'text-gray-500 hover:text-white'}`}
      >
        {label}
      </button>
    );
  };
  
  const Chevron: React.FC<{ isOpen: boolean }> = ({ isOpen }) => (
      <svg className={`w-5 h-5 text-gray-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
      </svg>
  );

  return (
    <div className="min-h-screen bg-[#050505] text-white selection:bg-indigo-500/30">
      <div className="max-w-7xl mx-auto px-4 py-8">
        
        {/* Kopfbereich */}
        <header className="flex flex-col items-center mb-10 border-b border-white/5 pb-10 relative">
           <div className="absolute right-0 top-0 lg:top-2">
             <button onClick={() => setShowHelp(true)} className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-full border border-white/10 text-[10px] font-black tracking-widest transition-all">
                <span className="hidden sm:inline">HELP & TIPS</span>
                <span className="sm:hidden">?</span>
             </button>
           </div>
          <div className="bg-white/5 border border-white/10 px-4 py-1 rounded-full text-[9px] sm:text-[10px] font-black tracking-[0.3em] sm:tracking-[0.4em] text-white/40 mb-4 uppercase text-center mt-10 sm:mt-0 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_5px_#22c55e]"></span>
            <span>Professional Studio Pro • ID-LOCK v3.0 ACTIVE</span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-b from-white to-white/40 text-center">
            MUSE & MAKEUP
          </h1>
          <p className="text-[10px] sm:text-xs font-mono text-gray-500 mt-2 tracking-widest uppercase italic text-center">Identity Lock v3.0 • Anatomical Precision • 45 Expert Tools</p>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-6">
            
            {/* Upload-Bereich - Einklappbar auf Mobilgeräten */}
            <div className="bg-gray-900/40 border border-white/5 rounded-3xl p-4 sm:p-6 backdrop-blur-xl">
               <div 
                 className="flex justify-between items-center lg:hidden cursor-pointer"
                 onClick={() => setMobileUploadOpen(!mobileUploadOpen)}
               >
                   <h3 className="text-xs font-black tracking-widest text-gray-400 uppercase">Image Upload ({images.length})</h3>
                   <Chevron isOpen={mobileUploadOpen} />
               </div>
               
               <div className={`${mobileUploadOpen ? 'block mt-4 lg:mt-0' : 'hidden'} lg:block animate-fade-in`}>
                  <ImageUploader 
                    onImagesSelect={handleImagesSelect} 
                    images={images} 
                    onImageRemove={(idx) => setImages(prev => prev.filter((_, i) => i !== idx))} 
                    onImageClick={(url) => setZoomedImage({ src: url })}
                    onImageCrop={(idx) => setImageToCrop({ url: images[idx].url, index: idx, fileName: images[idx].name })}
                  />
               </div>
            </div>

            {/* Kontroll-Bereich - Einklappbar auf Mobilgeräten */}
            <div className="bg-gray-900/40 border border-white/5 rounded-3xl p-4 sm:p-6 backdrop-blur-xl space-y-6">
              
              <div 
                 className="flex justify-between items-center lg:hidden cursor-pointer"
                 onClick={() => setMobileControlsOpen(!mobileControlsOpen)}
               >
                   <h3 className="text-xs font-black tracking-widest text-gray-400 uppercase">Studio Settings</h3>
                   <Chevron isOpen={mobileControlsOpen} />
              </div>

              <div className={`${mobileControlsOpen ? 'block mt-4 lg:mt-0' : 'hidden'} lg:block animate-fade-in space-y-6`}>
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="flex border border-white/5 rounded-xl p-1 bg-black/20 overflow-x-auto max-w-full no-scrollbar">
                      <TabButton tab="presets" label="Presets" />
                      <TabButton tab="makeup" label="Makeup" />
                      <TabButton tab="adjustments" label="Adjust" />
                    </div>
                    <button 
                      onClick={() => setKeepClothing(!keepClothing)} 
                      className={`text-[9px] px-4 py-2 rounded-full border transition-all font-black tracking-widest whitespace-nowrap ${keepClothing ? 'bg-indigo-600 border-indigo-400 text-white shadow-[0_0_20px_rgba(79,70,229,0.3)]' : 'border-white/10 text-gray-500'}`}
                    >
                      CLOTHES: {keepClothing ? 'KEEP' : 'NEW'}
                    </button>
                  </div>

                  {activeControlTab === 'presets' && (
                    <div className="space-y-4 animate-fade-in">
                      <div className="relative">
                        <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar scroll-smooth pr-12">
                            {Object.keys(PRESET_CATEGORIES).map(cat => (
                            <button 
                                key={cat} 
                                onClick={() => setActivePresetTab(cat)}
                                className={`flex-shrink-0 px-5 py-2.5 text-[11px] font-black tracking-[0.1em] transition-all rounded-xl border ${activePresetTab === cat ? 'bg-white text-black border-white shadow-[0_0_20px_rgba(255,255,255,0.1)]' : 'bg-white/5 border-white/5 text-gray-500 hover:text-white hover:bg-white/10'}`}
                            >
                                {cat}
                            </button>
                            ))}
                        </div>
                        <div className="absolute right-0 top-0 bottom-2 w-12 bg-gradient-to-l from-[#131313] to-transparent pointer-events-none rounded-r-xl"></div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                        {(PRESET_CATEGORIES as any)[activePresetTab].map((p: any) => (
                          <button 
                            key={p.id} 
                            onClick={() => setPrompt(p.prompt)}
                            className={`text-left px-4 py-3.5 rounded-xl text-[10px] font-bold border transition-all duration-200 leading-tight group flex items-start gap-2.5 ${prompt === p.prompt ? 'bg-indigo-600/20 text-indigo-400 border-indigo-500/50' : 'bg-black/40 border-white/5 hover:border-white/20 text-gray-400 hover:text-white'}`}
                          >
                            <div className={`mt-1 w-1.5 h-1.5 rounded-full flex-shrink-0 ${prompt === p.prompt ? 'bg-indigo-400 shadow-[0_0_8px_rgba(129,140,248,0.8)]' : 'bg-white/10'}`}></div>
                            {p.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeControlTab === 'makeup' && (
                    <div className="animate-fade-in">
                      <MakeupPanel 
                        values={makeup}
                        onChange={(key, value) => setMakeup(prev => ({...prev, [key]: value}))}
                        onReset={() => setMakeup(initialMakeupState)}
                        disabled={isLoading}
                      />
                    </div>
                  )}
                  
                  {activeControlTab === 'adjustments' && (
                    <div className="animate-fade-in">
                      <AdjustmentPanel 
                        values={adjustments}
                        onChange={(key, value) => setAdjustments(prev => ({...prev, [key]: value}))}
                        onReset={() => setAdjustments(initialAdjustmentsState)}
                        disabled={isLoading}
                      />
                    </div>
                  )}


                  <div className="relative group">
                    <textarea 
                      value={prompt} 
                      onChange={(e) => setPrompt(e.target.value)}
                      placeholder="Eigene Regieanweisung..."
                      className="w-full h-24 bg-black/80 border border-white/10 rounded-2xl p-4 text-xs focus:outline-none focus:border-indigo-500/50 transition-all resize-none font-medium text-gray-300 placeholder:text-gray-700 custom-scrollbar"
                    />
                  </div>

                  <button 
                    id="develop-button"
                    onClick={handleSubmit} 
                    disabled={isLoading || images.length === 0}
                    className="w-full py-5 rounded-2xl font-black tracking-[0.6em] text-[10px] transition-all shadow-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:brightness-110 active:scale-[0.98] disabled:opacity-20 flex items-center justify-center gap-3"
                  >
                    {isLoading ? <><Spinner /> PROCESSING...</> : 'DEVELOP IMAGE'}
                  </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="bg-gray-900/40 border border-white/5 rounded-3xl p-4 sm:p-6 backdrop-blur-xl h-full min-h-[500px] lg:min-h-[600px] shadow-inner">
              <ResultDisplay 
                results={results} 
                onImageClick={(url, orig) => setZoomedImage({ src: url, originalSrc: orig })}
                onUseResultAsSource={(idx) => {
                    const r = results[idx].result;
                    if (r?.type === 'image') {
                        setImages([{ file: null, url: r.content, name: `re-edit-${images[idx].name}` }]);
                        setResults([]);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                    }
                }}
                onSaveClick={(url, name) => setSaveModalData({ url, originalFileName: name })}
                onRetry={handleSingleRetry}
              />
            </div>
          </div>
        </main>
      </div>

      {showHelp && <HelpModal onClose={() => setShowHelp(false)} />}
      {zoomedImage && <ZoomModal src={zoomedImage.src} originalSrc={zoomedImage.originalSrc} onClose={() => setZoomedImage(null)} />}
      {saveModalData && <SaveOptionsModal data={saveModalData} onClose={() => setSaveModalData(null)} />}
      {imageToCrop && <CropModal imageToCrop={imageToCrop} onClose={() => setImageToCrop(null)} onCropSave={(f, i) => {
          const url = URL.createObjectURL(f);
          const n = [...images]; n[i] = { file: f, url, name: f.name };
          setImages(n); setImageToCrop(null);
      }} />}
    </div>
  );
};

export default App;