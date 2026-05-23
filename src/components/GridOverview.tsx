import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { BookPage } from '../types';
import { BodyPartVisual } from './BodyPartVisual';
import { soundSynth } from '../utils/SoundManager';
import { speechSynth } from '../utils/SpeechManager';
import { bodyBookGridImg, getBgPosition } from '../utils/gridUtils';
import { Volume2, Sparkles, BookOpen } from 'lucide-react';
import { isCustomModeEnabled, getCustomPhoto } from '../utils/customPhotoManager';

interface GridOverviewProps {
  pages: BookPage[];
  onSelectPage: (id: string) => void;
  voiceOnTap: boolean;
  gridStyle?: 'cartoon' | 'photo';
  chineseDialect?: 'mandarin' | 'cantonese';
}

export const GridOverview: React.FC<GridOverviewProps> = ({
  pages,
  onSelectPage,
  voiceOnTap,
  gridStyle = 'photo',
  chineseDialect = 'mandarin',
}) => {
  const [customMode, setCustomMode] = useState(false);
  const [custom3x3, setCustom3x3] = useState<string | null>(null);
  const [customPhotos, setCustomPhotos] = useState<Record<string, string | null>>({});

  // Ensure precisely the first 9 pages (Cover + 8 body organs) are drawn in the core 3x3 grid
  const pagesToRender = pages.slice(0, 9);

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

  const handleCardClick = (page: BookPage) => {
    switch (page.soundEffect) {
      case 'pop': soundSynth.playPop(); break;
      case 'sparkle': soundSynth.playSparkle(); break;
      case 'cute': soundSynth.playCute(); break;
      case 'bounce': soundSynth.playBounce(); break;
      case 'warm': soundSynth.playWarm(); break;
      case 'jingle': soundSynth.playJingle(); break;
      case 'wave': soundSynth.playWave(); break;
      case 'happy': soundSynth.playHappy(); break;
      default: soundSynth.playPop();
    }

    if (voiceOnTap) {
      const text = chineseDialect === 'cantonese' ? (page.titleZhy || page.titleZh) : page.titleZh;
      const langKey = chineseDialect === 'cantonese' ? 'cantonese' : 'zh';
      speechSynth.speak(
        `${page.titleEn}. ${text}`,
        'en',
        {
          rate: 0.95,
          pitch: 1.15,
          onEnd: () => {
            setTimeout(() => {
              speechSynth.speak(text, langKey, { rate: 1.0, pitch: 1.15 });
            }, 300);
          }
        }
      );
    }
  };

  const handleOpenDetail = (pageId: string) => {
    soundSynth.playCute();
    onSelectPage(pageId);
  };

  // Morandi organic colors for text letters
  const morandiColors = [
    'text-[#DE9E36]', // Gold
    'text-[#4A90E2]', // Soft Blue
    'text-[#D085AF]', // Muted Rose
    'text-[#7CB342]', // Sage Green
    'text-[#FF8A65]', // Peach Orange
    'text-[#26A69A]', // Mint Teal
    'text-[#8E24AA]', // Pastel Violet
  ];

  // DK-Style educational card captions with simple, engaging sentence structures
  const getEngagingBilingualCaption = (pageId: string) => {
    switch (pageId) {
      case 'cover': return { en: "My First Body", zh: "我的身体书" };
      case 'eyes': return { en: "This is my eye", zh: "这是我的眼睛" };
      case 'ears': return { en: "These are my ears", zh: "这是我的耳朵" };
      case 'nose': return { en: "This is my nose", zh: "这是我的鼻子" };
      case 'mouth': return { en: "This is my mouth", zh: "这是我的嘴巴" };
      case 'hands': return { en: "These are my hands", zh: "这是我的双手" };
      case 'tummy': return { en: "This is my tummy", zh: "这是我的肚子" };
      case 'legs': return { en: "These are my legs", zh: "这是我的双腿" };
      case 'feet': return { en: "These are my feet", zh: "这是我的双脚" };
      default: return { en: "This is my body", zh: "我的健康身体" };
    }
  };

  // Maps each cell of the 3x3 layout to custom dotted arrow lines (pointing to the body parts)
  const renderDottedArrowSVG = (pageId: string) => {
    let startX = 20;
    let startY = 85;
    let endX = 50;
    let endY = 50;
    let label = "Part / 部位";

    switch (pageId) {
      case 'cover':
        startX = 15; startY = 85; endX = 50; endY = 48; label = "Baby Face / 小脸蛋";
        break;
      case 'eyes':
        startX = 15; startY = 85; endX = 40; endY = 52; label = "Cute Iris / 明亮眼";
        break;
      case 'ears':
        startX = 85; startY = 85; endX = 48; endY = 55; label = "Little Ear / 听声音";
        break;
      case 'nose':
        startX = 85; startY = 20; endX = 52; endY = 52; label = "Tiny Nose / 闻花香";
        break;
      case 'mouth':
        startX = 15; startY = 15; endX = 50; endY = 58; label = "Soft Lips / 学说话";
        break;
      case 'hands':
        startX = 82; startY = 82; endX = 52; endY = 55; label = "Chubby Hand / 拍拍手";
        break;
      case 'tummy':
        startX = 15; startY = 82; endX = 48; endY = 56; label = "Soft Belly / 哈哈笑";
        break;
      case 'legs':
        startX = 82; startY = 18; endX = 55; endY = 62; label = "Strong Knee / 步步行";
        break;
      case 'feet':
        startX = 15; startY = 15; endX = 48; endY = 58; label = "Little Toes / 踏踏步";
        break;
    }

    return (
      <svg className="absolute inset-0 w-full h-full pointer-events-none select-none z-10" viewBox="0 0 100 100">
        <defs>
          <marker
            id={`arrowhead-${pageId}`}
            viewBox="0 0 10 10"
            refX="6"
            refY="5"
            markerWidth="4"
            markerHeight="4"
            orient="auto-start-reverse"
          >
            <path d="M 0 2 L 8 5 L 0 8 z" fill="url(#morandi-gradient)" />
          </marker>
          <linearGradient id="morandi-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#DE9E36" />
            <stop offset="100%" stopColor="#D085AF" />
          </linearGradient>
        </defs>

        {/* Delicate dotted line */}
        <line
          x1={startX}
          y1={startY}
          x2={endX}
          y2={endY}
          stroke="url(#morandi-gradient)"
          strokeWidth="0.8"
          strokeDasharray="2 3"
          markerEnd={`url(#arrowhead-${pageId})`}
          className="opacity-80 group-hover:opacity-100 transition-opacity"
        />

        {/* Small sticker point */}
        <circle cx={startX} cy={startY} r="1.5" fill="#DE9E36" />
        
        {/* Soft, micro educational arrow sticker text */}
        <text 
          x={startX < 50 ? startX + 2 : startX - 25} 
          y={startY < 50 ? startY + 5 : startY - 3} 
          fill="#8D6E63" 
          fontSize="4" 
          fontWeight="black"
          fontFamily="monospace"
          className="bg-white/80 p-0.5 rounded opacity-90 select-none pointer-events-none"
        >
          {label.split(' / ')[0]}
        </text>
      </svg>
    );
  };

  return (
    <div className="w-full flex flex-col items-center">
      {gridStyle === 'photo' ? (
        /* Real Generated 3x3 Photographic Grid */
        <div 
          id="book-photo-grid"
          className="w-full max-w-[660px] aspect-square rounded-[32px] overflow-hidden shadow-2xl border-4 border-[#EFEBE4] relative bg-[#FAF7F0] select-none"
        >
          {/* 3x3 Background Tiles Layer */}
          <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 gap-0 pointer-events-none">
            {pagesToRender.map((p) => {
              const specPhoto = customMode ? customPhotos[p.id] : null;
              const global3x3 = customMode ? custom3x3 : null;

              let bgStyle = {};
              if (specPhoto) {
                bgStyle = {
                  backgroundImage: `url(${specPhoto})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                };
              } else if (global3x3) {
                bgStyle = {
                  backgroundImage: `url(${global3x3})`,
                  backgroundSize: '300% 300%',
                  backgroundPosition: getBgPosition(p.id),
                };
              } else {
                bgStyle = {
                  backgroundImage: `url(${bodyBookGridImg})`,
                  backgroundSize: '300% 300%',
                  backgroundPosition: getBgPosition(p.id),
                };
              }

              return (
                <div 
                  key={`bg-tile-${p.id}`}
                  className="w-full h-full border-[0.5px] border-[#F2ECE1]/10 bg-no-repeat bg-center"
                  style={bgStyle}
                />
              );
            })}
          </div>
          
          {/* Overlay interactive grid coordinate hotspots */}
          <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 gap-0 p-0 bg-gradient-to-t from-slate-900/10 to-transparent pointer-events-auto">
            {pagesToRender.map((page, index) => {
              const caption = getEngagingBilingualCaption(page.id);
              return (
                <motion.div
                  key={page.id}
                  onClick={() => handleCardClick(page)}
                  className="relative col-span-1 row-span-1 aspect-square cursor-pointer group flex flex-col justify-between p-2.5 select-none overflow-hidden"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: index * 0.03, duration: 0.25 }}
                >
                  {/* Micro index circle badge in corner */}
                  <div 
                    className="absolute top-2 left-2 z-20 w-5.5 h-5.5 rounded-full text-[9px] font-mono font-black text-white flex items-center justify-center shadow-xs select-none"
                    style={{ backgroundColor: page.accentColor }}
                  >
                    {page.pageNumber}
                  </div>

                  {/* Micro organ naive icon badge in other corner */}
                  <div className="absolute top-2 right-2 z-20 bg-white/80 backdrop-blur-xs px-1.5 py-0.5 rounded-lg border border-white/60 shadow-xxs font-extrabold text-[11px] select-none text-stone-700">
                    {page.emoji}
                  </div>

                  {/* Dotted Arrow SVG overlay pointing directly to focal spot */}
                  {renderDottedArrowSVG(page.id)}

                  {/* Floating Action Glass Panels on Hover */}
                  <div className="absolute inset-0 bg-stone-900/15 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 rounded-2xl z-20">
                    <button
                      id={`tap-say-photo-${page.id}`}
                      title="Listen / 读音"
                      onClick={(e) => {
                        e.stopPropagation();
                        const text = chineseDialect === 'cantonese' ? (page.titleZhy || page.titleZh) : page.titleZh;
                        const langKey = chineseDialect === 'cantonese' ? 'cantonese' : 'zh';
                        speechSynth.speak(page.titleEn, 'en', {
                          onEnd: () => speechSynth.speak(text, langKey)
                        });
                        soundSynth.playSparkle();
                      }}
                      className="bg-white/95 text-slate-700 hover:text-white hover:bg-amber-400 p-2.5 rounded-full shadow-md transform hover:scale-115 transition-all cursor-pointer"
                    >
                      <Volume2 size={15} />
                    </button>
                    <button
                      id={`open-detail-photo-${page.id}`}
                      title="Explore Story / 绘本详情"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenDetail(page.id);
                      }}
                      className="bg-white/95 text-slate-700 hover:text-white hover:bg-teal-500 p-2.5 rounded-full shadow-md transform hover:scale-115 transition-all flex items-center justify-center cursor-pointer"
                    >
                      <BookOpen size={15} />
                    </button>
                  </div>
                  
                  {/* Space filler to push typography down */}
                  <div />

                  {/* HIGH-END MULTICOLORED EDUCATION COGNITIVE CARD FOOTER */}
                  <div className="relative pointer-events-none z-10 w-full px-1.5 py-1 sm:py-1.5 bg-white/95 backdrop-blur-md rounded-xl border border-white/80 shadow-xs flex flex-col items-center gap-0.5 group-hover:scale-102 transition-transform select-none">
                    <p className="text-[9px] sm:text-[10px] font-black uppercase tracking-tight text-center line-clamp-1 flex flex-wrap justify-center gap-x-0.5">
                      {caption.en.split(' ').map((word, wIdx) => {
                        const wordColor = morandiColors[(wIdx + index) % morandiColors.length];
                        return (
                          <span key={`cap-en-${word}-${wIdx}`} className={wordColor}>
                            {word}
                          </span>
                        );
                      })}
                    </p>
                    <p className="text-[9px] sm:text-[10px] font-black text-center font-sans tracking-wide leading-none opacity-90 block">
                      {chineseDialect === 'cantonese' ? (page.titleZhy || page.titleZh) : page.titleZh}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Original Interactive Vector Art Grid */
        <div 
          id="book-main-grid"
          className="w-full max-w-[660px] aspect-square grid grid-cols-3 gap-0 p-0 bg-[#EFEBE4] rounded-3xl shadow-xl overflow-hidden border border-[#D9D3C7]"
        >
          {pagesToRender.map((page, index) => {
            const caption = getEngagingBilingualCaption(page.id);
            return (
              <motion.div
                key={page.id}
                onClick={() => handleCardClick(page)}
                className={`relative col-span-1 aspect-square ${page.bgColor} flex flex-col justify-between p-2 sm:p-2.5 border-[0.5px] border-[#F2ECE1]/20 cursor-pointer group hover:z-10`}
                whileHover={{ 
                  scale: 1.015,
                  boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.08)"
                }}
                whileTap={{ scale: 0.98 }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.02, duration: 0.25 }}
              >
                {/* Colored Ribbon / Header Info */}
                <div className="flex justify-between items-center w-full z-10">
                  <span 
                    className="font-mono text-[9px] sm:text-xs font-black px-1.5 py-0.5 rounded-full text-white select-none"
                    style={{ backgroundColor: page.accentColor }}
                  >
                    {page.pageNumber}
                  </span>

                  <span className="text-xs sm:text-sm opacity-90 select-none">
                    {page.emoji}
                  </span>
                </div>

                {/* Interactive Vector Core Illustration */}
                <div className="flex-1 min-h-0 w-full flex items-center justify-center py-1 overflow-hidden">
                  <BodyPartVisual 
                    id={page.id} 
                    interactive={true} 
                    accentColor={page.accentColor}
                  />
                </div>

                {/* DK-style Multicolored Font card footer */}
                <div className="relative pointer-events-none z-10 w-full px-1 py-1 bg-white/90 backdrop-blur-md rounded-xl border border-white/60 shadow-xs flex flex-col items-center gap-0.5 select-none">
                  <p className="text-[9px] sm:text-[10px] font-black uppercase tracking-tight text-center line-clamp-1 flex flex-wrap justify-center gap-x-0.5">
                    {caption.en.split(' ').map((word, wIdx) => {
                      const wordColor = morandiColors[(wIdx + index) % morandiColors.length];
                      return (
                        <span key={`cap-vec-en-${word}-${wIdx}`} className={wordColor}>
                          {word}
                        </span>
                      );
                    })}
                  </p>
                  <p className="text-[9px] sm:text-[10px] font-bold text-center text-slate-500 leading-none block">
                    {chineseDialect === 'cantonese' ? (page.titleZhy || page.titleZh) : page.titleZh}
                  </p>
                </div>

                {/* Action Floating Buttons Overlay */}
                <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <button
                    id={`tap-say-${page.id}`}
                    title="Listen / 读音"
                    onClick={(e) => {
                      e.stopPropagation();
                      const text = chineseDialect === 'cantonese' ? (page.titleZhy || page.titleZh) : page.titleZh;
                      const langKey = chineseDialect === 'cantonese' ? 'cantonese' : 'zh';
                      speechSynth.speak(page.titleEn, 'en', {
                        onEnd: () => speechSynth.speak(text, langKey)
                      });
                      soundSynth.playSparkle();
                    }}
                    className="bg-white/95 text-slate-700 hover:text-white hover:bg-amber-400 p-2 rounded-full shadow-md transform hover:scale-115 transition-all cursor-pointer"
                  >
                    <Volume2 size={16} />
                  </button>
                  <button
                    id={`open-detail-${page.id}`}
                    title="Explore Story / 绘本详情"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenDetail(page.id);
                    }}
                    className="bg-white/95 text-slate-700 hover:text-white hover:bg-teal-500 p-2 rounded-full shadow-md transform hover:scale-115 transition-all flex items-center justify-center cursor-pointer"
                  >
                    <BookOpen size={16} />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Grid instruction indicator */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-xs font-medium text-slate-500 font-mono">
        <span className="flex items-center gap-1.5"><Sparkles size={14} className="text-yellow-500" /> Tap any page to hear fun synthesized sounds!</span>
        <span className="hidden sm:inline">•</span>
        <span className="flex items-center gap-1.5"><BookOpen size={14} className="text-teal-500" /> Hover and click book icon to unlock DK-style details!</span>
      </div>
    </div>
  );
};

