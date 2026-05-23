import { useState, useEffect } from 'react';
import { bookPages } from './data';
import { AppMode } from './types';
import { GridOverview } from './components/GridOverview';
import { BookDetailView } from './components/BookDetailView';
import { CardsView } from './components/CardsView';
import { QuizView } from './components/QuizView';
import { soundSynth } from './utils/SoundManager';
import { speechSynth } from './utils/SpeechManager';
import { BookOpen, Award, CreditCard, Grid, Volume2, Sparkles, Volume1, Volume } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import { CustomPhotoConfigurator } from './components/CustomPhotoConfigurator';
import { isCustomModeEnabled } from './utils/customPhotoManager';

export default function App() {
  const [mode, setMode] = useState<AppMode>('grid');
  const [selectedPageId, setSelectedPageId] = useState<string | null>(null);
  
  // Custom picture setup
  const [customModeActive, setCustomModeActive] = useState(false);
  const [showConfigurator, setShowConfigurator] = useState(false);

  // Child learning configurations
  const [voiceOnTap, setVoiceOnTap] = useState(true);
  const [readingSpeed, setReadingSpeed] = useState(0.95); // 0.7 = Slow, 0.95 = Normal, 1.25 = Fast
  const [gridStyle, setGridStyle] = useState<'cartoon' | 'photo'>('photo'); // Default to photo to show user's photography immediately
  const [chineseDialect, setChineseDialect] = useState<'mandarin' | 'cantonese'>('cantonese');

  // Get active book page
  const currentPage = bookPages.find(p => p.id === selectedPageId) || bookPages[0];

  useEffect(() => {
    const handleSync = () => {
      setCustomModeActive(isCustomModeEnabled());
    };
    handleSync();
    window.addEventListener('baby-custom-photos-changed', handleSync);
    return () => window.removeEventListener('baby-custom-photos-changed', handleSync);
  }, []);

  useEffect(() => {
    // Initial friendly greeting synthesis upon loading if client has support
    const timer = setTimeout(() => {
      soundSynth.playSuccessJingle();
      if (voiceOnTap) {
        speechSynth.speak("Welcome to my first body learning book! Let's explore together!", 'en', {
          rate: readingSpeed,
          onEnd: () => {
            setTimeout(() => {
              if (chineseDialect === 'cantonese') {
                speechSynth.speak("歡迎嚟到我嘅身體世界，等我哋一齊探索學習啦！", 'cantonese', { rate: readingSpeed });
              } else {
                speechSynth.speak("欢迎来到我的身体世界，让我们一起来探索学习吧！", 'zh', { rate: readingSpeed });
              }
            }, 300);
          }
        });
      }
    }, 1200);

    return () => {
      clearTimeout(timer);
      speechSynth.stop();
    };
  }, [chineseDialect]);

  const handleModeChange = (newMode: AppMode) => {
    soundSynth.playJingle();
    speechSynth.stop();
    setMode(newMode);
    
    // Auto speech triggers
    if (newMode === 'quiz') {
      soundSynth.playWarm();
    } else if (newMode === 'cards') {
      soundSynth.playHappy();
    } else if (newMode === 'grid') {
      setSelectedPageId(null);
    }
  };

  const handlePrevPage = () => {
    const idx = bookPages.findIndex(p => p.id === selectedPageId);
    if (idx !== -1) {
      const prevIdx = (idx - 1 + bookPages.length) % bookPages.length;
      setSelectedPageId(bookPages[prevIdx].id);
    }
  };

  const handleNextPage = () => {
    const idx = bookPages.findIndex(p => p.id === selectedPageId);
    if (idx !== -1) {
      const nextIdx = (idx + 1) % bookPages.length;
      setSelectedPageId(bookPages[nextIdx].id);
    }
  };

  return (
    <div id="app-root-container" className="min-h-screen bg-[#FDFBF7] text-[#4A3E3D] selection:bg-amber-100 selection:text-amber-900 pb-16">
      
      {/* Visual background decorative blobs */}
      <div className="absolute top-0 left-0 w-full overflow-hidden h-96 pointer-events-none select-none z-0">
        <div className="absolute -top-12 -left-12 w-64 h-64 rounded-full bg-amber-100/40 blur-3xl" />
        <div className="absolute top-24 -right-16 w-80 h-80 rounded-full bg-teal-100/30 blur-3xl" />
        <div className="absolute top-1/2 left-1/3 w-72 h-72 rounded-full bg-rose-100/30 blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 pt-6 flex flex-col gap-6">
        
        {/* Child-Friendly Header Area */}
        <header className="flex flex-col md:flex-row items-center justify-between gap-4 border-b border-[#F2ECE1] pb-6">
          <div className="flex items-center gap-3">
            <span role="img" aria-label="baby" className="text-4xl filter drop-shadow-sm select-none animate-bounce" style={{ animationDuration: '4s' }}>
              👶
            </span>
            <div className="text-center md:text-left">
              <h1 className="text-2.5xl sm:text-3xl font-black tracking-tight font-sans text-stone-800">
                My First Body <span className="text-sm font-mono font-bold text-amber-500 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200/50">COGNITION</span>
              </h1>
              <p className="text-slate-500 font-bold text-xs sm:text-[13px] font-sans mt-0.5 flex items-center justify-center md:justify-start gap-1">
                <span>我的第一本双语身体大百科</span>
                <span className="text-slate-300">•</span>
                <span className="text-emerald-500">Interactive Child learning Cards & Quiz</span>
              </p>
            </div>
          </div>

          {/* Quick Vocal speech support details & Customization */}
          <div className="flex flex-wrap items-center justify-center md:justify-end gap-2.5">
            {/* Custom child photo settings button */}
            <button
              id="btn-open-custom-album-manager"
              onClick={() => {
                soundSynth.playBounce();
                setShowConfigurator(true);
              }}
              className="relative bg-amber-500 hover:bg-amber-600 active:scale-95 text-white font-extrabold text-xs px-4.5 py-2.5 rounded-2xl shadow-md transition-all cursor-pointer flex items-center gap-2"
            >
              <Sparkles size={14} className="text-yellow-200 animate-pulse" />
              <span>📸 定製兒子照片 (專屬寶寶)</span>
              {customModeActive && (
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 border border-white inline-block animate-ping" />
              )}
            </button>

            <div className="flex flex-wrap items-center gap-2.5 bg-white/80 border border-[#F2ECE1] px-4 py-2 rounded-2xl shadow-xs justify-center md:justify-end">
            
            {/* Visual Style Selector Toggle */}
            <div className="flex bg-[#EFEBE4]/60 p-1 rounded-xl border border-[#D9D3C7]/40">
              <button
                id="style-toggle-photo"
                onClick={() => {
                  soundSynth.playPop();
                  setGridStyle('photo');
                }}
                className={`px-3 py-1 rounded-lg text-[10px] font-extrabold transition-all flex items-center gap-1 cursor-pointer ${
                  gridStyle === 'photo'
                    ? 'bg-amber-500 text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <span>📸 摄影实景</span>
              </button>
              <button
                id="style-toggle-cartoon"
                onClick={() => {
                  soundSynth.playPop();
                  setGridStyle('cartoon');
                }}
                className={`px-3 py-1 rounded-lg text-[10px] font-extrabold transition-all flex items-center gap-1 cursor-pointer ${
                  gridStyle === 'cartoon'
                    ? 'bg-amber-500 text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <span>🎨 极简动画</span>
              </button>
            </div>

            {/* Dialect Switcher Toggle (Cantonese vs. Mandarin) */}
            <div className="flex bg-[#EFEBE4]/60 p-1 rounded-xl border border-[#D9D3C7]/40">
              <button
                id="dialect-toggle-cantonese"
                onClick={() => {
                  soundSynth.playPop();
                  setChineseDialect('cantonese');
                }}
                className={`px-3  py-1 rounded-lg text-[10px] font-extrabold transition-all flex items-center gap-1 cursor-pointer ${
                  chineseDialect === 'cantonese'
                    ? 'bg-amber-800 text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <span>🗣️ 廣東話 (粵)</span>
              </button>
              <button
                id="dialect-toggle-mandarin"
                onClick={() => {
                  soundSynth.playPop();
                  setChineseDialect('mandarin');
                }}
                className={`px-3 py-1 rounded-lg text-[10px] font-extrabold transition-all flex items-center gap-1 cursor-pointer ${
                  chineseDialect === 'mandarin'
                    ? 'bg-amber-600/70 text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <span>🗣️ 普通話 (普)</span>
              </button>
            </div>

            {/* Pronounce toggle */}
            <button
              id="btn-toggle-speech-autoplay"
              onClick={() => {
                soundSynth.playPop();
                setVoiceOnTap(!voiceOnTap);
              }}
              className={`flex items-center gap-1 text-[11px] font-mono font-extrabold px-3 py-1.5 rounded-xl cursor-pointer transition-all ${
                voiceOnTap 
                  ? 'bg-emerald-500 text-white' 
                  : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
              }`}
            >
              <Volume2 size={13} className={voiceOnTap ? 'animate-pulse' : ''} />
              <span>{voiceOnTap ? 'Voice: ON' : 'Voice: OFF'}</span>
            </button>

            {/* Reading Speed Indicator */}
            <div className="flex items-center gap-1 border-l border-[#F2ECE1] pl-2.5">
              <span className="text-[10px] sm:text-xs font-mono font-bold text-slate-400">SPEED:</span>
              <div className="flex gap-0.5">
                {[
                  { label: "Slow", val: 0.7, icon: <Volume size={11} /> },
                  { label: "Medium", val: 0.95, icon: <Volume1 size={11} /> },
                  { label: "Fast", val: 1.25, icon: <Volume2 size={11} /> }
                ].map((sp) => (
                  <button
                    key={sp.label}
                    id={`btn-speed-${sp.label.toLowerCase()}`}
                    title={sp.label}
                    onClick={() => {
                      soundSynth.playPop();
                      setReadingSpeed(sp.val);
                    }}
                    className={`p-1.5 rounded-md text-[10px] text-slate-500 cursor-pointer transition-all ${
                      readingSpeed === sp.val 
                        ? 'bg-amber-100 text-amber-800 border border-amber-200/50 font-black' 
                        : 'text-slate-400 hover:bg-slate-50'
                    }`}
                  >
                    {sp.icon}
                  </button>
                ))}
              </div>
            </div>
          </div>
          </div>
        </header>

        {/* Dynamic Mode Tabs Navigation */}
        <nav id="app-navigation-bar" className="w-full flex items-center justify-center">
          <div className="bg-[#EFEBE4]/80 p-1.5 rounded-2xl flex items-center gap-1 sm:gap-2 shadow-inner border border-[#D9D3C7] w-full max-w-[560px]">
            {[
              { id: 'grid', labelEn: '3x3 Grid', labelZh: '探索格', icon: <Grid size={15} /> },
              { id: 'book', labelEn: 'Story Book', labelZh: '绘本读', icon: <BookOpen size={15} /> },
              { id: 'cards', labelEn: 'Flash Cards', labelZh: '识字卡', icon: <CreditCard size={15} /> },
              { id: 'quiz', labelEn: 'Guess Game', labelZh: '猜部位', icon: <Award size={15} /> }
            ].map((tab) => {
              const isActive = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`nav-tab-${tab.id}`}
                  onClick={() => handleModeChange(tab.id as AppMode)}
                  className={`flex-1 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 py-2 px-1 text-center rounded-xl cursor-pointer transition-all ${
                    isActive
                      ? 'bg-white text-slate-900 font-extrabold shadow-sm scale-102 transform'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/40'
                  }`}
                >
                  <span className={isActive ? 'text-teal-600' : 'text-slate-400'}>
                    {tab.icon}
                  </span>
                  <div className="flex flex-col items-center sm:items-start text-[10px] sm:text-xs leading-none">
                    <span className="font-sans font-black tracking-tight">{tab.labelEn}</span>
                    <span className="font-mono text-[9px] font-medium opacity-80 mt-0.5">{tab.labelZh}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Master Content Stage stage containing router views with slide fades */}
        <main id="main-application-panel" className="w-full min-h-[460px] flex items-center justify-center">
          {mode === 'grid' && (
            <GridOverview 
              pages={bookPages} 
              onSelectPage={(id) => {
                setSelectedPageId(id);
                setMode('book');
              }}
              voiceOnTap={voiceOnTap}
              gridStyle={gridStyle}
              chineseDialect={chineseDialect}
            />
          )}

          {mode === 'book' && (
            <BookDetailView 
              page={currentPage} 
              onClose={() => setMode('grid')}
              onPrev={handlePrevPage}
              onNext={handleNextPage}
              voiceOnTap={voiceOnTap}
              rate={readingSpeed}
              gridStyle={gridStyle}
              chineseDialect={chineseDialect}
            />
          )}

          {mode === 'cards' && (
            <CardsView 
              pages={bookPages}
              voiceOnTap={voiceOnTap}
              rate={readingSpeed}
              gridStyle={gridStyle}
              chineseDialect={chineseDialect}
            />
          )}

          {mode === 'quiz' && (
            <QuizView 
              pages={bookPages}
              gridStyle={gridStyle}
            />
          )}
        </main>

        {/* Tiny, clean copyright/brand footer */}
        <footer className="mt-8 border-t border-[#F2ECE1] pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 select-none text-slate-400 font-mono text-[11px] font-bold">
          <div className="flex items-center gap-1 pb-1">
            <Sparkles size={12} className="text-yellow-500 animate-spin" style={{ animationDuration: '5s' }} />
            <span>LEARNING COMPANION FOR CHILDREN aged 2-6</span>
          </div>
          <div>
            <span>© 2026 MY FIRST BODY COGNITION PLATFORM</span>
          </div>
        </footer>

      </div>

      <AnimatePresence>
        {showConfigurator && (
          <CustomPhotoConfigurator onClose={() => setShowConfigurator(false)} />
        )}
      </AnimatePresence>
    </div>
  );
}
