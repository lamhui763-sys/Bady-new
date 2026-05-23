import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BookPage } from '../types';
import { BodyPartVisual } from './BodyPartVisual';
import { soundSynth } from '../utils/SoundManager';
import { speechSynth } from '../utils/SpeechManager';
import { bodyBookGridImg, getBgPosition } from '../utils/gridUtils';
import { Volume2, RefreshCw, ChevronLeft, ChevronRight, Sparkles, Languages } from 'lucide-react';
import { isCustomModeEnabled, getCustomPhoto } from '../utils/customPhotoManager';

interface CardsViewProps {
  pages: BookPage[];
  voiceOnTap: boolean;
  rate: number;
  gridStyle?: 'cartoon' | 'photo';
  chineseDialect?: 'mandarin' | 'cantonese';
}

export const CardsView: React.FC<CardsViewProps> = ({
  pages,
  voiceOnTap,
  rate,
  gridStyle = 'photo',
  chineseDialect = 'mandarin',
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const [customMode, setCustomMode] = useState(false);
  const [custom3x3, setCustom3x3] = useState<string | null>(null);
  const [customPhotos, setCustomPhotos] = useState<Record<string, string | null>>({});

  useEffect(() => {
    const handleSync = () => {
      setCustomMode(isCustomModeEnabled());
      setCustom3x3(getCustomPhoto('grid3x3'));
      setCustomPhotos({
        cover: getCustomPhoto('cover'),
        eyes: getCustomPhoto('eyes'),
        ears: getCustomPhoto('ears'),
        nose: getCustomPhoto('nose'),
        mouth: getCustomPhoto('mouth'),
        hands: getCustomPhoto('hands'),
        tummy: getCustomPhoto('tummy'),
        legs: getCustomPhoto('legs'),
        feet: getCustomPhoto('feet'),
      });
    };
    handleSync();
    window.addEventListener('baby-custom-photos-changed', handleSync);
    return () => window.removeEventListener('baby-custom-photos-changed', handleSync);
  }, []);

  const page = pages[currentIndex];

  const handleSpeakWord = (e: React.MouseEvent, lang: 'en' | 'zh') => {
    e.stopPropagation();
    soundSynth.playSparkle();
    
    if (lang === 'en') {
      speechSynth.speak(page.titleEn, 'en', { rate });
    } else {
      const text = chineseDialect === 'cantonese' ? (page.titleZhy || page.titleZh) : page.titleZh;
      const langKey = chineseDialect === 'cantonese' ? 'cantonese' : 'zh';
      speechSynth.speak(text, langKey, { rate });
    }
  };

  const handleSpeakBoth = (e: React.MouseEvent) => {
    e.stopPropagation();
    soundSynth.playWarm();
    const text = chineseDialect === 'cantonese' ? (page.titleZhy || page.titleZh) : page.titleZh;
    const langKey = chineseDialect === 'cantonese' ? 'cantonese' : 'zh';
    speechSynth.speak(page.titleEn, 'en', {
      rate,
      onEnd: () => {
        setTimeout(() => {
          speechSynth.speak(text, langKey, { rate });
        }, 150);
      }
    });
  };

  const handleFlip = () => {
    soundSynth.playPop();
    setIsFlipped(!isFlipped);
  };

  const handleNextCard = () => {
    soundSynth.playBounce();
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % pages.length);
  };

  const handlePrevCard = () => {
    soundSynth.playBounce();
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + pages.length) % pages.length);
  };

  return (
    <div id="flashcards-learning-panel" className="w-full max-w-[620px] mx-auto flex flex-col items-center gap-6">
      
      {/* Top micro panel */}
      <div className="w-full flex justify-between items-center text-xs font-mono font-black text-slate-400 select-none">
        <span>LEARNING FLASHCARDS / 双语认知识字卡</span>
        <span>{currentIndex + 1} / {pages.length}</span>
      </div>

      {/* 3D Flashcard Wrapper */}
      <div 
        id={`flashcard-3d-box-${page.id}`}
        onClick={handleFlip}
        className="relative w-full aspect-4/5 sm:aspect-square max-w-[420px] cursor-pointer"
        style={{ perspective: 1200 }}
      >
        <motion.div
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.55, ease: "easeInOut" }}
          style={{ transformStyle: "preserve-3d" }}
          className="relative w-full h-full select-none"
        >
          {/* FRONT SIDE */}
          <div 
            className="absolute inset-0 w-full h-full backface-hidden bg-white rounded-3xl p-6 sm:p-8 flex flex-col justify-between items-center border-4 border-slate-100 shadow-xl"
            style={{ 
              backfaceVisibility: "hidden",
              boxShadow: "0 20px 40px -15px rgba(0, 0, 0, 0.08), 0 15px 20px -10px rgba(0, 0, 0, 0.06)" 
            }}
          >
            {/* Top info */}
            <div className="w-full flex items-center justify-between">
              <span 
                className="font-mono font-black text-xs px-2.5 py-1 rounded-full text-white"
                style={{ backgroundColor: page.accentColor }}
              >
                No. {page.pageNumber}
              </span>
              <span className="text-sm font-mono text-slate-400 font-bold flex items-center gap-1">
                <Languages size={13} /> ENGLISH FRONT
              </span>
            </div>

            {/* Huge Naive Center Visual Illustration */}
            <div className="flex-1 w-full max-h-[180px] sm:max-h-[220px] flex items-center justify-center p-2">
              <div className="w-44 h-44 flex items-center justify-center">
                {gridStyle === 'photo' ? (
                  <div
                    className="w-40 h-40 rounded-3xl shadow-xl border-4 border-slate-50 bg-no-repeat overflow-hidden bg-[#FAF7F0] bg-center"
                    style={
                      customMode && customPhotos[page.id] ? {
                        backgroundImage: `url(${customPhotos[page.id]})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center'
                      } : customMode && custom3x3 ? {
                        backgroundImage: `url(${custom3x3})`,
                        backgroundSize: '300% 300%',
                        backgroundPosition: getBgPosition(page.id)
                      } : {
                        backgroundImage: `url(${bodyBookGridImg})`,
                        backgroundSize: '300% 300%',
                        backgroundPosition: getBgPosition(page.id)
                      }
                    }
                  />
                ) : (
                  <BodyPartVisual id={page.id} interactive={false} accentColor={page.accentColor} />
                )}
              </div>
            </div>

            {/* Vocal Title & Speak Trigger */}
            <div className="w-full text-center flex flex-col gap-2">
              <h2 className="text-2.5xl sm:text-3.5xl font-extrabold tracking-tight text-slate-800 uppercase font-sans">
                {page.titleEn}
              </h2>
              
              <div className="flex justify-center items-center gap-2 mt-1">
                <button
                  id={`speak-front-en-${page.id}`}
                  onClick={(e) => handleSpeakWord(e, 'en')}
                  className="bg-sky-50 text-sky-700 hover:bg-sky-100 px-4 py-2 rounded-full font-bold font-mono text-xs flex items-center gap-1 shadow-xs"
                >
                  <Volume2 size={14} /> Listen / 发音
                </button>
                <span className="text-[10px] text-slate-400 font-mono font-bold uppercase p-1">
                  TAP CARD TO FLIP
                </span>
              </div>
            </div>
          </div>

          {/* BACK SIDE (Rotated Y 180deg) */}
          <div 
            className="absolute inset-0 w-full h-full backface-hidden rounded-3xl p-6 sm:p-8 flex flex-col justify-between items-center border-4 border-slate-100 bg-[#FCFBF8] shadow-xl"
            style={{ 
              backfaceVisibility: "hidden", 
              transform: "rotateY(180deg)",
              boxShadow: "0 20px 40px -15px rgba(0, 0, 0, 0.08), 0 15px 20px -10px rgba(0, 0, 0, 0.06)" 
            }}
          >
            {/* Top info back */}
            <div className="w-full flex items-center justify-between">
              <span 
                className="font-mono font-black text-xs px-2.5 py-1 rounded-full text-white"
                style={{ backgroundColor: page.accentColor }}
              >
                No. {page.pageNumber}
              </span>
              <span className="text-xs font-mono text-slate-400 font-bold flex items-center gap-1">
                <Languages size={13} /> 中文背面 CHINESE BACK
              </span>
            </div>

            {/* Big Simplified Chinese Characters Area with high contrast children fonts */}
            <div className="flex-1 flex flex-col justify-center items-center gap-2 text-center">
              <span className="text-4xl sm:text-5xl font-extrabold select-all tracking-wide filter drop-shadow-xs flex flex-col items-center gap-2" style={{ color: page.accentColor }}>
                <span>{chineseDialect === 'cantonese' ? (page.titleZhy || page.titleZh) : page.titleZh}</span>
                {chineseDialect === 'cantonese' && (
                  <span className="text-xs bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full font-mono font-bold select-none">粵語發音</span>
                )}
              </span>
              <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest mt-1">
                {chineseDialect === 'cantonese' ? 'Hong Kong Cantonese Accent' : 'Pinyin System Pronunciation'}
              </span>
            </div>

            {/* Action Pronunciations & Helper details */}
            <div className="w-full flex flex-col gap-3 text-center">
              <div className="flex justify-center items-center gap-2">
                <button
                  id={`speak-back-zh-${page.id}`}
                  onClick={(e) => handleSpeakWord(e, 'zh')}
                  className="bg-amber-50 text-amber-800 hover:bg-amber-100 px-4 py-2 rounded-full font-extrabold font-mono text-xs flex items-center gap-1 shadow-xs"
                >
                  <Volume2 size={14} /> {chineseDialect === 'cantonese' ? '廣東話發音' : '中文发音'}
                </button>

                <button
                  id={`speak-both-${page.id}`}
                  onClick={handleSpeakBoth}
                  className="bg-indigo-50 text-indigo-800 hover:bg-indigo-100 px-4 py-2 rounded-full font-extrabold font-mono text-xs flex items-center gap-1 shadow-xs"
                >
                  <RefreshCw size={13} /> Dual / 双语
                </button>
              </div>

              <div className="text-[11px] text-slate-500 bg-slate-100/70 p-2 rounded-xl text-center leading-relaxed">
                {(chineseDialect === 'cantonese' ? (page.storyZhy || page.storyZh) : page.storyZh).substring(0, 48)}...
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Flip controls & slide indicator */}
      <div className="flex items-center justify-center gap-6 mt-2 select-none w-full">
        <button
          id="btn-cards-prev"
          onClick={handlePrevCard}
          className="bg-white hover:bg-slate-50 border border-slate-100 p-3 rounded-2xl shadow-md text-slate-600 active:scale-95 transition-all"
        >
          <ChevronLeft size={20} />
        </button>

        <button
          id="btn-trigger-flip"
          onClick={handleFlip}
          className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-mono font-bold text-xs px-6 py-3.5 rounded-full shadow-lg hover:scale-102 transition-transform"
        >
          <RefreshCw size={14} className="animate-spin" style={{ animationDuration: '4s' }} />
          <span>FLIP FLASHCARD / 翻转卡片</span>
        </button>

        <button
          id="btn-cards-next"
          onClick={handleNextCard}
          className="bg-white hover:bg-slate-50 border border-slate-100 p-3 rounded-2xl shadow-md text-slate-600 active:scale-95 transition-all"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      <p className="text-[11px] font-mono font-bold text-slate-400 text-center flex items-center gap-1 justify-center">
        <Sparkles size={12} className="text-yellow-500" /> Tap on any side to rotate card or listen to the spoken names!
      </p>
    </div>
  );
};
