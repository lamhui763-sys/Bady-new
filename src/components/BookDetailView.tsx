import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BookPage } from '../types';
import { BodyPartVisual } from './BodyPartVisual';
import { soundSynth } from '../utils/SoundManager';
import { speechSynth } from '../utils/SpeechManager';
import { bodyBookGridImg, getBgPosition } from '../utils/gridUtils';
import { 
  Volume2, 
  ArrowLeft, 
  ArrowRight, 
  Grid, 
  Sparkles, 
  HelpCircle, 
  BookOpen, 
  Mic, 
  Printer, 
  Music, 
  RefreshCw,
  Award,
  Layers
} from 'lucide-react';
import { isCustomModeEnabled, getCustomPhoto } from '../utils/customPhotoManager';

interface BookDetailViewProps {
  page: BookPage;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  voiceOnTap: boolean;
  rate: number;
  gridStyle?: 'cartoon' | 'photo';
  chineseDialect?: 'mandarin' | 'cantonese';
}

export const BookDetailView: React.FC<BookDetailViewProps> = ({
  page,
  onClose,
  onPrev,
  onNext,
  voiceOnTap,
  rate,
  gridStyle = 'photo',
  chineseDialect = 'mandarin',
}) => {
  const [selectedDetail, setSelectedDetail] = useState<typeof page.interactiveDetails[0] | null>(null);
  const [isReadingPage, setIsReadingPage] = useState(false);
  const [viewMode, setViewMode] = useState<'flip' | 'interactive'>('flip');
  const [showPrintModal, setShowPrintModal] = useState(false);

  // Karaoke body song state
  const [isPlayingSong, setIsPlayingSong] = useState(false);
  const [highlightWordIdx, setHighlightWordIdx] = useState(-1);
  const [songTimers, setSongTimers] = useState<number[]>([]);
  const audioCtxRef = useRef<AudioContext | null>(null);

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
    return () => {
      window.removeEventListener('baby-custom-photos-changed', handleSync);
      // Clean up child song audio playing on unmount
      stopNurserySong();
    };
  }, []);

  // Close details pop-ups on slide transition
  useEffect(() => {
    setSelectedDetail(null);
    setIsReadingPage(false);
    stopNurserySong();
    
    // Auto voice-over page titles
    if (voiceOnTap) {
      triggerReadTitle();
    }
  }, [page]);

  const triggerReadTitle = () => {
    const titleText = chineseDialect === 'cantonese' ? (page.titleZhy || page.titleZh) : page.titleZh;
    const langKey = chineseDialect === 'cantonese' ? 'cantonese' : 'zh';
    speechSynth.speak(page.titleEn, 'en', {
      rate,
      onEnd: () => {
        setTimeout(() => {
          speechSynth.speak(titleText, langKey, { rate });
        }, 150);
      }
    });
  };

  const handleReadFullStory = () => {
    if (isReadingPage) {
      speechSynth.stop();
      setIsReadingPage(false);
      return;
    }

    const storyText = chineseDialect === 'cantonese' ? (page.storyZhy || page.storyZh) : page.storyZh;
    const langKey = chineseDialect === 'cantonese' ? 'cantonese' : 'zh';

    setIsReadingPage(true);
    speechSynth.speak(page.storyEn, 'en', {
      rate: rate - 0.05,
      onStart: () => soundSynth.playWarm(),
      onEnd: () => {
        setTimeout(() => {
          speechSynth.speak(storyText, langKey, {
            rate,
            onEnd: () => setIsReadingPage(false),
            onError: () => setIsReadingPage(false)
          });
        }, 300);
      },
      onError: () => setIsReadingPage(false)
    });
  };

  const handleSelectDetail = (detail: typeof page.interactiveDetails[0]) => {
    soundSynth.playPop();
    setSelectedDetail(detail);

    const labelText = chineseDialect === 'cantonese' ? (detail.labelZhy || detail.labelZh) : detail.labelZh;
    const descText = chineseDialect === 'cantonese' ? (detail.descriptionZhy || detail.descriptionZh) : detail.descriptionZh;
    const langKey = chineseDialect === 'cantonese' ? 'cantonese' : 'zh';

    speechSynth.speak(detail.labelEn, 'en', {
      rate,
      onEnd: () => {
        setTimeout(() => {
          speechSynth.speak(labelText, langKey, {
            rate,
            onEnd: () => {
              setTimeout(() => {
                speechSynth.speak(detail.descriptionEn, 'en', {
                  rate,
                  onEnd: () => {
                    setTimeout(() => {
                      speechSynth.speak(descText, langKey, { rate });
                    }, 150);
                  }
                });
              }, 250);
            }
          });
        }, 150);
      }
    });
  };

  // STOP the synthesized music track safely
  const stopNurserySong = () => {
    songTimers.forEach(id => window.clearTimeout(id));
    setSongTimers([]);
    setIsPlayingSong(false);
    setHighlightWordIdx(-1);
    if (audioCtxRef.current) {
      try {
        audioCtxRef.current.close();
      } catch (e) {}
      audioCtxRef.current = null;
    }
  };

  // Synthesize rhythmic C-Major baby nursery rhyme (Head Shoulders Knees and Toes melody sequence!)
  const playNurserySong = () => {
    if (isPlayingSong) {
      stopNurserySong();
      return;
    }
    
    setIsPlayingSong(true);
    setHighlightWordIdx(0);

    const AudioCtxClass = (window.AudioContext || (window as any).webkitAudioContext);
    if (!AudioCtxClass) return;
    const ctx = new AudioCtxClass();
    audioCtxRef.current = ctx;

    let time = ctx.currentTime + 0.1;

    const playBellTone = (freq: number, start: number, duration: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'triangle'; // Smooth, pure maternal lullaby chime
      osc.frequency.value = freq;
      
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.18, start + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration);
    };

    // Notes mapped to C4-C5 diatonic frequencies
    const melody = [
      { note: 'G4', freq: 392.00, dur: 0.5 },
      { note: 'G4', freq: 392.00, dur: 0.5 },
      { note: 'A4', freq: 440.00, dur: 0.8 },
      { note: 'G4', freq: 392.00, dur: 0.8 },
      { note: 'C5', freq: 523.25, dur: 0.5 },
      { note: 'E4', freq: 329.63, dur: 0.8 },
      { note: 'F4', freq: 349.23, dur: 0.5 },
      { note: 'F4', freq: 349.23, dur: 0.5 },
      { note: 'E4', freq: 329.63, dur: 0.8 },
      { note: 'D4', freq: 293.66, dur: 0.8 },
      { note: 'C4', freq: 261.63, dur: 1.2 },
    ];

    const triggers = [
      0.0, // Eyes
      1.0, // Ears
      2.0, // Nose
      3.0, // Mouth
      4.0, // Hands
      5.0, // Tummy
      5.8, // Legs
      6.6, // Feet
      7.6  // Toe!
    ];

    let timers: number[] = [];

    // Schedule active auditory chime frequencies
    melody.forEach((item, idx) => {
      const startT = time + idx * 0.85;
      playBellTone(item.freq, startT, 0.7);
    });

    // Schedule visual bouncy karaoke highlight line jumps
    triggers.forEach((sec, idx) => {
      const id = window.setTimeout(() => {
        setHighlightWordIdx(idx);
        soundSynth.playCute(); // minor click
      }, sec * 1000 + 100);
      timers.push(id);
    });

    // Grand finale reset timer
    const finalId = window.setTimeout(() => {
      stopNurserySong();
    }, melody.length * 850 + 600);
    timers.push(finalId);

    setSongTimers(timers);
  };

  const morandiColors = [
    'text-[#DE9E36]', // Gold
    'text-[#4A90E2]', // Soft Blue
    'text-[#D085AF]', // Muted Rose
    'text-[#7CB342]', // Sage Green
    'text-[#FF8A65]', // Peach Orange
    'text-[#26A69A]', // Mint Teal
    'text-[#8E24AA]', // Pastel Violet
  ];

  // Visual text renderer with customized Morandi coloring for early education tactile feel
  const renderMorandiPhrase = (pageId: string) => {
    let enPhrase = "";
    let zhPhrase = "";

    switch (pageId) {
      case 'cover':
        enPhrase = "My First Body";
        zhPhrase = "我的第一本身体认知书";
        break;
      case 'eyes':
        enPhrase = "This is my eye";
        zhPhrase = "这是我的眼睛";
        break;
      case 'ears':
        enPhrase = "These are my ears";
        zhPhrase = "这是我的耳朵";
        break;
      case 'nose':
        enPhrase = "This is my nose";
        zhPhrase = "这是我的小鼻子";
        break;
      case 'mouth':
        enPhrase = "This is my mouth";
        zhPhrase = "这是我的嘴巴";
        break;
      case 'hands':
        enPhrase = "These are my hands";
        zhPhrase = "这是我的双手";
        break;
      case 'tummy':
        enPhrase = "This is my tummy";
        zhPhrase = "这是我的小肚子";
        break;
      case 'legs':
        enPhrase = "These are my legs";
        zhPhrase = "这是我的双腿";
        break;
      case 'feet':
        enPhrase = "These are my feet";
        zhPhrase = "这是我的双脚";
        break;
      case 'song':
        enPhrase = "Bilingual Body Song";
        zhPhrase = "双语身体律动歌";
        break;
      default:
        enPhrase = "Smile and look around";
        zhPhrase = "笑一笑看世界";
    }

    const enWords = enPhrase.split(' ');
    const zhPairs = zhPhrase.match(/[\u4e00-\u9fa5]{1,2}/g) || [zhPhrase];

    return (
      <div className="flex flex-col items-center gap-1.5 text-center font-display select-none">
        <div className="flex flex-wrap justify-center gap-x-2 text-2xl sm:text-3xl font-black uppercase tracking-tight">
          {enWords.map((word, idx) => {
            const colorClass = morandiColors[idx % morandiColors.length];
            return (
              <span key={`en-word-${idx}`} className={`${colorClass} hover:scale-105 transition-all inline-block`}>
                {word}
              </span>
            );
          })}
        </div>
        <div className="flex flex-wrap justify-center gap-x-1 font-sans text-sm sm:text-base font-bold text-slate-500">
          {zhPairs.map((pair, idx) => {
            const colorClass = morandiColors[(idx + 2) % morandiColors.length];
            return (
              <span key={`zh-pair-${idx}`} className={`${colorClass} hover:scale-105 transition-all inline-block`}>
                {pair}
              </span>
            );
          })}
        </div>
      </div>
    );
  };

  // Maps each cell of the book structure to beautiful dotted arrow lines (pointing to the body parts)
  const renderDottedArrowSVGLabel = (pageId: string) => {
    let startX = 20;
    let startY = 82;
    let endX = 50;
    let endY = 50;
    let label = "Part / 部位";

    switch (pageId) {
      case 'cover':
        startX = 12; startY = 84; endX = 50; endY = 48; label = "Baby Face / 小脸蛋";
        break;
      case 'eyes':
        startX = 12; startY = 84; endX = 40; endY = 52; label = "Cute Iris / 明亮眼";
        break;
      case 'ears':
        startX = 88; startY = 84; endX = 48; endY = 55; label = "Little Ear / 听声音";
        break;
      case 'nose':
        startX = 88; startY = 16; endX = 52; endY = 52; label = "Tiny Nose / 闻花香";
        break;
      case 'mouth':
        startX = 12; startY = 16; endX = 50; endY = 58; label = "Soft Lips / 学说话";
        break;
      case 'hands':
        startX = 85; startY = 85; endX = 52; endY = 55; label = "Chubby Hand / 拍拍手";
        break;
      case 'tummy':
        startX = 12; startY = 85; endX = 48; endY = 56; label = "Soft Belly / 哈哈笑";
        break;
      case 'legs':
        startX = 85; startY = 15; endX = 55; endY = 62; label = "Strong Knee / 步步行";
        break;
      case 'feet':
        startX = 12; startY = 16; endX = 48; endY = 58; label = "Little Toes / 踏踏步";
        break;
      case 'song':
        startX = 15; startY = 85; endX = 50; endY = 50; label = "Happy Rhymes / 拍子";
        break;
    }

    return (
      <svg className="absolute inset-0 w-full h-full pointer-events-none select-none z-10" viewBox="0 0 100 100">
        <defs>
          <marker
            id={`arrowhead-detail-${pageId}`}
            viewBox="0 0 10 10"
            refX="6"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M 0 2 L 8 5 L 0 8 z" fill="url(#morandi-gradient-detail)" />
          </marker>
          <linearGradient id="morandi-gradient-detail" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#DE9E36" />
            <stop offset="100%" stopColor="#D085AF" />
          </linearGradient>
        </defs>

        {/* Dotted arrow */}
        <line
          x1={startX}
          y1={startY}
          x2={endX}
          y2={endY}
          stroke="url(#morandi-gradient-detail)"
          strokeWidth="0.8"
          strokeDasharray="2 3"
          markerEnd={`url(#arrowhead-detail-${pageId})`}
          className="opacity-90"
        />

        {/* Sticky dot bubble */}
        <circle cx={startX} cy={startY} r="2" fill="#DE9E36" className="animate-pulse" />
        
        {/* Dynamic annotation subtitle */}
        <g>
          <rect 
            x={startX < 50 ? startX + 3 : startX - 35} 
            y={startY - 4} 
            width="32" 
            height="8" 
            rx="2" 
            fill="#FFF9E6" 
            stroke="#E1C699" 
            strokeWidth="0.3" 
            className="opacity-95"
          />
          <text 
            x={startX < 50 ? startX + 5 : startX - 33} 
            y={startY + 1.2} 
            fill="#8D6E63" 
            fontSize="3.2" 
            fontWeight="black"
            fontFamily="sans-serif"
          >
            {label}
          </text>
        </g>
      </svg>
    );
  };

  // Special Bilingual song lyric arrays for karaoke Bouncing Ball action
  const songLyrics = [
    { en: "🎵 Eyes, eyes, blink blink blink,", zh: "眼睛眼睛，眨呀眨。" },
    { en: "👂 Ears, ears, listen and hear,", zh: "耳朵耳朵，听声音。" },
    { en: "👃 Nose, nose, sniff sniff sniff,", zh: "鼻子鼻子，闻一闻。" },
    { en: "👄 Mouth, mouth, sing a sweet song,", zh: "嘴巴嘴巴，唱甜歌。" },
    { en: "🙌 Hands, hands, clap clap clap,", zh: "双手双手，拍一拍。" },
    { en: "🧸 Tummy, tummy, tickle and laugh,", zh: "小肚子小肚子，哈哈笑！" },
    { en: "🏃 Legs, legs, run and jump high,", zh: "双腿双腿，跳啊跳。" },
    { en: "🐾 Feet, feet, stamp stamp stamp,", zh: "双脚双脚，踏踏步。" },
    { en: "💖 We love our body from head to toe!", zh: "我们爱全身上下，从头到脚！" }
  ];

  return (
    <div id={`book-detail-${page.id}`} className="w-full max-w-[1000px] mx-auto flex flex-col gap-5">
      
      {/* Top micro toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FCFBF9] px-4 py-3 sm:py-3.5 rounded-3xl border border-[#EBE6DE] shadow-xs select-none">
        
        {/* Left Side: Index & Print PDF album helper */}
        <div className="flex items-center gap-2">
          <button
            id="btn-back-grid"
            onClick={() => {
              soundSynth.playCute();
              onClose();
            }}
            className="flex items-center gap-2 text-slate-600 hover:text-amber-600 font-bold font-mono text-xs px-3.5 py-2 rounded-2xl hover:bg-amber-50/50 transition-all border border-[#ECE6DE] bg-white text-stone-700"
          >
            <Grid size={14} className="text-amber-500" />
            <span>Index Grid / 目录</span>
          </button>

          <button
            id="btn-compile-pdf"
            onClick={() => {
              soundSynth.playJingle();
              setShowPrintModal(true);
            }}
            className="flex items-center gap-2 bg-indigo-50/50 hover:bg-indigo-100 text-indigo-700 font-black font-mono text-xs px-3.5 py-2 rounded-2xl transition-all border border-indigo-200"
          >
            <Printer size={14} />
            <span>Save E-Book PDF / 打印画册</span>
          </button>
        </div>

        {/* Middle Switch: Flip spread vs Study scan card */}
        <div className="bg-[#EDE9E2] p-1 rounded-2xl flex items-center gap-1 border border-[#E2DDD5]">
          <button
            id="tab-view-flip"
            onClick={() => {
              soundSynth.playPop();
              setViewMode('flip');
            }}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black font-sans transition-all ${
              viewMode === 'flip' 
                ? 'bg-white text-stone-900 shadow-xs' 
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            <BookOpen size={13} className="text-amber-500" />
            <span>Interactive Spread / 3D双页绘本</span>
          </button>
          
          <button
            id="tab-view-interactive"
            onClick={() => {
              soundSynth.playPop();
              setViewMode('interactive');
            }}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black font-sans transition-all ${
              viewMode === 'interactive' 
                ? 'bg-white text-stone-900 shadow-xs' 
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            <Layers size={13} className="text-indigo-500" />
            <span>Study Cards Mode / 单页认知大图</span>
          </button>
        </div>

        {/* Right Side: Page counter */}
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] text-slate-400 font-bold uppercase">BOOK PAGES</span>
          <span className="font-mono text-sm font-black text-[#5C4D4A] bg-[#FFFBF4] px-3 py-1 rounded-xl border border-[#ECE0CE]">
            {page.pageNumber} / 10
          </span>
        </div>
      </div>

      {page.id === 'song' ? (
        /* SPECIAL PAGE 10 BILINGUAL SONG INTERACTIVE PLAYER */
        <div className="w-full bg-[#FFFDF0] border-4 border-[#F3ECD8] rounded-[40px] p-6 md:p-8 shadow-2xl relative overflow-hidden select-none">
          
          {/* Animated decorative musical particles */}
          <div className="absolute top-4 right-12 text-3xl opacity-30 animate-pulse">🎵</div>
          <div className="absolute bottom-12 left-8 text-2xl opacity-20 animate-bounce">🎶</div>

          <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-8 items-stretch">
            
            {/* Left Page: Floating nursery music synthesizer box */}
            <div className="col-span-1 md:col-span-5 bg-gradient-to-br from-[#FFFCEE] to-[#FFF3E0] border border-[#ECD9BD] rounded-3xl p-6 flex flex-col justify-between items-center text-center relative min-h-[350px] shadow-sm">
              <div className="absolute top-3 left-3 flex items-center gap-1 opacity-70">
                <Music size={14} className="text-[#DE6B48] animate-spin" style={{ animationDuration: '6s' }} />
                <span className="text-[10px] font-mono font-bold text-[#8D6E63] uppercase">Nursery Rhyme Box</span>
              </div>

              <div />

              {/* Central Audio visualization disc */}
              <div className="relative">
                <motion.div 
                  animate={{ rotate: isPlayingSong ? 360 : 0 }}
                  transition={{ repeat: Infinity, duration: 12, ease: "linear" }}
                  className="w-40 h-40 rounded-full border-8 border-[#ECD9BD] bg-[#FFF] flex items-center justify-center shadow-md relative"
                >
                  <div className="w-24 h-24 rounded-full bg-[#F3ECD8] flex flex-col items-center justify-center p-3 text-center border-4 border-dashed border-[#DE6B48]/30">
                    <span className="text-4xl">🎵</span>
                  </div>
                </motion.div>
                
                {isPlayingSong && (
                  <span className="absolute -top-1 -right-1 flex h-4 w-4">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500"></span>
                  </span>
                )}
              </div>

              <div className="space-y-3 w-full">
                <div className="px-4 py-2 bg-white/80 rounded-2xl border border-[#ECD9BD]\/60 shadow-xxs">
                  <span className="text-xs font-mono font-black text-rose-500 uppercase tracking-widest block">SING & WIGGLE</span>
                  <span className="text-xs text-stone-600 font-semibold leading-tight mt-0.5 block">Tap active parts on yourself as we sing!</span>
                </div>

                <div className="flex gap-2 w-full">
                  <button
                    id="btn-play-nursery-song"
                    onClick={playNurserySong}
                    className="flex-1 bg-[#DE6B48] hover:bg-[#C95B39] text-white font-extrabold font-mono text-xs py-3.5 px-4 rounded-2xl shadow-md cursor-pointer flex items-center justify-center gap-2 transform active:scale-95 transition-all"
                  >
                    {isPlayingSong ? <RefreshCw className="animate-spin" size={14} /> : <Music size={14} />}
                    <span>{isPlayingSong ? "STOP MUSIC / 停止" : "PLAY SONG TUNE / 演奏律动"}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right Page: Bouncing Bouncy Lyrics Karaoke Track */}
            <div className="col-span-1 md:col-span-7 bg-white p-6 sm:p-8 rounded-[28px] border border-[#ECD9BD] shadow-sm flex flex-col justify-between gap-6">
              <div>
                <span className="inline-block px-3 py-1 text-[11px] font-black tracking-widest uppercase rounded-lg text-white bg-[#DE6B48] font-mono select-none">
                  Bilingual Ryhthms / 双语律动歌词
                </span>
                
                <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-800 font-sans mt-3">
                  Body Parts Song / 身体部位之歌
                </h1>
                <p className="text-xs font-mono text-slate-400 mt-0.5">English-Chinese Toddler Sing-Along</p>
              </div>

              {/* Karaoke lines feed */}
              <div className="space-y-2 mt-2">
                {songLyrics.map((lyric, idx) => {
                  const isActive = highlightWordIdx === idx;
                  return (
                    <motion.div
                      key={`lyric-${idx}`}
                      animate={isActive ? { scale: 1.025, x: 5 } : { scale: 1, x: 0 }}
                      className={`p-2.5 rounded-xl border transition-all flex justify-between items-center ${
                        isActive 
                          ? 'bg-rose-50 border-rose-200 shadow-xs' 
                          : 'bg-stone-50/50 border-transparent'
                      }`}
                    >
                      <div className="text-left select-all">
                        <p className={`text-xs sm:text-sm font-sans font-black ${isActive ? 'text-rose-600' : 'text-slate-700'}`}>
                          {lyric.en}
                        </p>
                        <p className={`text-[11px] sm:text-xs font-bold leading-tight mt-0.5 ${isActive ? 'text-rose-500' : 'text-slate-400'}`}>
                          {lyric.zh}
                        </p>
                      </div>

                      {isActive && (
                        <div className="text-lg animate-bounce">
                          🎈
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </div>

              {/* Fact box */}
              <div className="bg-[#FFFCEF] border border-[#ECD9BD]/60 rounded-2xl p-4">
                <span className="font-sans text-[11px] font-black text-amber-800 mr-2 uppercase tracking-wide">💡 Cognition Fact:</span>
                <p className="text-xs text-[#8D6E63] font-medium leading-relaxed mt-1">
                  Bouncing and clapping to rhythmic music deepens neural patterns, reinforcing infant phonetic learning and tactile memory!
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : viewMode === 'interactive' ? (
        /* SINGLE PAGE STUDY SCAN CARD MODE (With pinpoint hotspots) */
        <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
          
          {/* Left Side: Illustration container */}
          <div className={`col-span-1 md:col-span-5 ${page.bgColor} border border-slate-100 rounded-3xl p-5 flex flex-col justify-between shadow-md relative min-h-[380px] overflow-hidden`}>
            
            <div className="absolute top-3 left-3 flex items-center gap-1 opacity-70">
              <Sparkles size={14} className="text-yellow-500 animate-spin" />
              <span className="text-[10px] font-mono font-bold text-slate-400 select-none">STUDY MODE / 认知探索</span>
            </div>

            {/* Core Graphic */}
            <div className="relative flex-1 w-full flex items-center justify-center my-4">
              <div className="relative w-full aspect-square max-w-[280px]">
                
                {gridStyle === 'photo' ? (
                  <div
                    className="w-full h-full rounded-[24px] shadow-lg border-2 border-white bg-no-repeat overflow-hidden bg-center"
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
                  <BodyPartVisual 
                    id={page.id} 
                    interactive={true} 
                    accentColor={page.accentColor}
                  />
                )}

                {/* Hotspot triggers overlay */}
                {page.interactiveDetails.map((detail, idx) => {
                  const isSelected = selectedDetail?.labelEn === detail.labelEn;
                  return (
                    <motion.button
                      key={`${detail.labelEn}-${idx}`}
                      onClick={() => handleSelectDetail(detail)}
                      id={`hotspot-pin-${page.id}-${idx}`}
                      className="absolute z-20 flex items-center justify-center pointer-events-auto"
                      style={{ left: `${detail.x}%`, top: `${detail.y}%` }}
                      whileHover={{ scale: 1.25 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <span className="absolute inline-flex h-8 w-8 rounded-full opacity-60 animate-ping" style={{ backgroundColor: page.accentColor }} />
                      
                      <span 
                        className={`relative flex items-center justify-center h-5.5 w-5.5 rounded-full shadow-md border-2 border-white transition-all ${
                          isSelected ? 'scale-120' : ''
                        }`}
                        style={{ backgroundColor: page.accentColor }}
                      >
                        <span className="rounded-full h-1.5 w-1.5 bg-white" />
                      </span>

                      <div 
                        className={`absolute bottom-7 whitespace-nowrap bg-slate-900/90 text-xs text-white px-2.5 py-1 rounded-md font-extrabold transition-all shadow-md flex items-center gap-1.5 ${
                          isSelected ? 'opacity-100 scale-100 translate-y-0' : 'opacity-85 scale-90 translate-y-1'
                        }`}
                      >
                        <span>{detail.emoji ?? page.emoji}</span>
                        <span>{detail.labelEn}</span>
                        <span className="border-l border-white/25 pl-1.5 text-[10px] opacity-80">{detail.labelZh}</span>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            <div className="w-full text-center mt-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/80 rounded-full text-[11px] font-mono text-slate-500 border border-slate-100/60 font-bold shadow-xxs">
                <HelpCircle size={12} className="text-orange-400" /> Tap bright dots on picture to learn features!
              </span>
            </div>
          </div>

          {/* Right Side: Study facts */}
          <div className="col-span-1 md:col-span-7 flex flex-col gap-4 justify-between">
            
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-sm flex-1 flex flex-col justify-between gap-6 relative overflow-hidden">
              <div className="absolute top-1 right-2 font-mono text-[72px] text-slate-100/50 font-black select-none pointer-events-none">
                {page.pageNumber}
              </div>

              <div className="space-y-4">
                <div>
                  <span 
                    className="inline-block px-3 py-1 text-[11px] font-black tracking-widest uppercase rounded-lg text-white select-none font-mono"
                    style={{ backgroundColor: page.accentColor }}
                  >
                    ORGAN OVERVIEW / 认知概述
                  </span>
                  
                  <h1 
                    className="text-2xl sm:text-3.5xl font-extrabold mt-3 flex items-center gap-2"
                    style={{ color: page.textColor.replace('text-', '') }}
                  >
                    <span>{page.emoji}</span>
                    <span>{page.titleEn}</span>
                  </h1>
                  
                  <h2 className="text-base sm:text-lg font-bold text-slate-500 mt-1 flex items-center gap-1.5">
                    <span>{chineseDialect === 'cantonese' ? (page.titleZhy || page.titleZh) : page.titleZh}</span>
                  </h2>
                </div>

                <div className="space-y-3 pt-1.5">
                  <p className="text-sm sm:text-base leading-relaxed text-slate-700 font-medium select-all">
                    {page.storyEn}
                  </p>
                  
                  <div className="border-l-2 pl-3 sm:pl-4 mt-2" style={{ borderColor: page.accentColor }}>
                    <p className="text-xs sm:text-sm leading-relaxed text-slate-500 select-all font-semibold">
                      {chineseDialect === 'cantonese' ? (page.storyZhy || page.storyZh) : page.storyZh}
                    </p>
                  </div>
                </div>
              </div>

              {/* Bottom Fact block */}
              <div className="bg-amber-50/50 border border-amber-100/80 rounded-2xl p-4 sm:p-5 relative mt-3">
                <div className="absolute -top-3 left-4 bg-amber-400 text-white font-mono text-[9px] font-black px-2 py-0.5 rounded-full select-none flex items-center gap-1 shadow-xxs">
                  <Sparkles size={10} />
                  <span>BABY COGNITIVE TIPS / 育儿小贴士</span>
                </div>
                <div className="space-y-2 text-xs sm:text-[13px] text-amber-900 font-semibold leading-relaxed">
                  <p>{page.funFactEn}</p>
                  <p className="opacity-85 text-amber-850 mt-1 pb-0.5 border-t border-amber-200/40 pt-1.5 font-bold">
                    {chineseDialect === 'cantonese' ? (page.funFactZhy || page.funFactZh) : page.funFactZh}
                  </p>
                </div>
              </div>
            </div>

            {/* Hotspot details block pop */}
            <AnimatePresence mode="wait">
              {selectedDetail ? (
                <motion.div
                  key={selectedDetail.labelEn}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="bg-[#2D2A2A] text-white p-5 rounded-3xl shadow-lg border border-[#3D3A3A] relative flex flex-col gap-2 shadow-xl"
                >
                  <button
                    id="btn-close-popover"
                    onClick={() => setSelectedDetail(null)}
                    className="absolute top-3 right-3 text-slate-400 hover:text-white text-xs font-mono bg-white/10 p-1 rounded-full cursor-pointer"
                  >
                    ✕
                  </button>

                  <div className="flex items-center gap-2">
                    <span className="font-sans font-black text-[15px] sm:text-lg text-white">
                      {selectedDetail.labelEn}
                    </span>
                    <span className="text-slate-400 font-bold text-xs sm:text-sm">
                      / {chineseDialect === 'cantonese' ? (selectedDetail.labelZhy || selectedDetail.labelZh) : selectedDetail.labelZh}
                    </span>
                  </div>

                  <div className="text-xs sm:text-[13px] leading-relaxed pl-1 text-slate-200">
                    <p className="font-semibold text-emerald-300">{selectedDetail.descriptionEn}</p>
                    <p className="text-slate-300 mt-1 opacity-90">
                      {chineseDialect === 'cantonese' ? (selectedDetail.descriptionZhy || selectedDetail.descriptionZh) : selectedDetail.descriptionZh}
                    </p>
                  </div>
                </motion.div>
              ) : (
                <div className="bg-slate-50 border border-slate-150 border-dashed p-5 rounded-3xl text-center select-none flex flex-col items-center justify-center gap-1.5">
                  <BookOpen size={16} className="text-slate-300 animate-pulse" />
                  <p className="text-xs font-mono font-black text-slate-400 uppercase">
                    KINDERGARTEN SCAN ACTIVE / 等待探索
                  </p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      ) : (
        /* DOUBLE PAGE MOOD-STYLISH PICTURE FLIP-BOOK VALUE */
        <div className="w-full bg-[#FAF6F0] border-4 border-[#EFEBE4] rounded-[42px] px-4 py-8 shadow-2xl relative select-none">
          
          <div className="absolute top-3 left-4 flex items-center gap-1.5 opacity-70">
            <BookOpen size={14} className="text-[#DE6B48]" />
            <span className="text-[10px] font-mono font-extrabold text-[#8D6E63] uppercase">Cozy Hardcover E-Album</span>
          </div>

          {/* Majestic physical openspread canvas wrapper */}
          <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-0 relative bg-[#FDFBF7] rounded-[24px] border-[1.5px] border-[#ECE5DC] overflow-hidden shadow-lg min-h-[460px]">
            
            {/* physical vertical book spine creaseline overlay divider */}
            <div className="hidden md:block absolute top-0 bottom-0 left-1/2 w-8 -ml-4 bg-gradient-to-r from-stone-900/0 via-stone-900/10 to-stone-900/0 pointer-events-none z-30" />
            <div className="hidden md:block absolute top-0 bottom-0 left-1/2 w-px bg-stone-900/15 pointer-events-none z-30" />

            {/* LEFT BOOK SIDE: 1:1 Educational Photo Card visualizer */}
            <div className="relative border-r-[0.5px] border-stone-200 p-6 sm:p-8 flex flex-col justify-between items-center bg-[#FAF8F5]">
              <div className="w-full flex justify-between items-center z-10">
                <span 
                  className="font-mono text-xs font-black px-2.5 py-1 rounded-full text-white shadow-xxs"
                  style={{ backgroundColor: page.accentColor }}
                >
                  Page {page.pageNumber}
                </span>
                
                <span className="text-xs font-mono text-stone-400 font-semibold flex items-center gap-1 uppercase">
                  {page.emoji} Card Visual
                </span>
              </div>

              {/* High-Resolution card mock stage */}
              <div className="relative flex-1 w-full max-h-[260px] sm:max-h-[300px] flex items-center justify-center p-2 my-2">
                <div className="w-48 h-48 sm:w-56 sm:h-56 relative group">
                  {gridStyle === 'photo' ? (
                    <div
                      className="w-full h-full rounded-2xl shadow-md border-4 border-white bg-no-repeat overflow-hidden bg-center"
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
                    <div className="w-full h-full bg-[#FBFAF2] border-2 border-stone-150 rounded-2xl p-4 shadow-sm flex items-center justify-center">
                      <BodyPartVisual id={page.id} interactive={false} accentColor={page.accentColor} />
                    </div>
                  )}

                  {/* Arrow SVG overlay annotations Always Visible on Ebook Flip Layout */}
                  {renderDottedArrowSVGLabel(page.id)}
                </div>
              </div>

              {/* Bouncy educational card phrase */}
              <div className="w-full pt-2">
                {renderMorandiPhrase(page.id)}
              </div>
            </div>

            {/* RIGHT BOOK SIDE: Detailed infant reasoning, stories, facts & voiceovers */}
            <div className="p-6 sm:p-8 flex flex-col justify-between gap-6 bg-[#FCFAF6] text-stone-800">
              
              <div className="space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="inline-block bg-[#FAF0DD] border border-[#ECD9BD] text-[#8D6E63] font-mono text-[10px] font-black px-2.5 py-0.5 rounded">
                      STORY & FACTS / 故事与科普
                    </span>
                    
                    <h3 className="text-xl sm:text-2xl font-black text-stone-800 mt-2 flex items-center gap-1.5">
                      {page.emoji} {page.titleEn}
                    </h3>
                    <h4 className="text-slate-500 font-bold text-xs sm:text-sm">
                      {chineseDialect === 'cantonese' ? (page.titleZhy || page.titleZh) : page.titleZh}
                    </h4>
                  </div>

                  {/* Vocal controls */}
                  <div className="flex gap-1.5">
                    <button
                      id="btn-trigger-vocal-flip"
                      onClick={handleReadFullStory}
                      className={`p-2.5 rounded-xl border transition-all ${
                        isReadingPage 
                          ? 'bg-rose-500 text-white border-rose-500 animate-pulse' 
                          : 'bg-[#FAF0E6] text-amber-900 border-[#ECD9BD] hover:bg-amber-100'
                      }`}
                      title="Read out loud / 读故事"
                    >
                      <Volume2 size={15} />
                    </button>
                  </div>
                </div>

                {/* Engaging story content */}
                <div className="space-y-2.5">
                  <p className="text-xs sm:text-sm leading-relaxed text-stone-700 font-medium select-all">
                    {page.storyEn}
                  </p>
                  
                  <div className="border-l-[2px] border-stone-300 pl-3.5 pt-0.5">
                    <p className="text-xs sm:text-sm leading-relaxed text-slate-500 select-all font-semibold italic">
                      {chineseDialect === 'cantonese' ? (page.storyZhy || page.storyZh) : page.storyZh}
                    </p>
                  </div>
                </div>
              </div>

              {/* Baby tips fact bubble */}
              <div className="bg-[#FFFCEE] border border-[#ECD9BD] rounded-xl p-4 shadow-xxs">
                <div className="flex items-center gap-1 text-[11px] font-mono font-black text-[#B07E38]">
                  <Sparkles size={11} />
                  <span>COGNI-TIPS / 科学科普</span>
                </div>
                
                <p className="text-xs text-[#8D6E63] font-medium leading-relaxed mt-1">
                  {page.funFactEn}
                </p>
                <p className="text-[11px] text-stone-400 font-bold leading-normal border-t border-[#ECD9BD]/40 pt-1.5 mt-1.5 block">
                  {chineseDialect === 'cantonese' ? (page.funFactZhy || page.funFactZh) : page.funFactZh}
                </p>
              </div>

              {/* Tap index guide instructions */}
              <p className="text-[10px] font-mono font-semibold text-stone-400 text-center leading-none">
                📖 Wiggle your own body part as you flip!
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Slide Navigation Foot Controllers */}
      <div className="flex items-center justify-between gap-4 mt-2 px-1">
        <button
          id="btn-prev-page"
          onClick={() => {
            soundSynth.playBounce();
            onPrev();
          }}
          className="flex items-center gap-1.5 bg-white hover:bg-slate-50 border border-slate-150 active:scale-95 text-slate-700 font-bold font-mono text-xs px-4.5 py-3 rounded-2xl transition-all shadow-sm cursor-pointer"
        >
          <ArrowLeft size={14} className="text-slate-500" />
          <span>PREV PAGE / 上一页</span>
        </button>

        <span className="hidden sm:inline text-[11px] font-mono font-extrabold text-slate-400 select-none">
          📖 USE ARROWS OR SWIPE TO READ THE PICTURE BOOK
        </span>

        <button
          id="btn-next-page"
          onClick={() => {
            soundSynth.playBounce();
            onNext();
          }}
          className="flex items-center gap-1.5 bg-slate-900 border border-slate-900 hover:bg-slate-800 active:scale-95 text-white font-bold font-mono text-xs px-4.5 py-3 rounded-2xl transition-all shadow-md cursor-pointer"
        >
          <span>NEXT PAGE / 下一页</span>
          <ArrowRight size={14} />
        </button>
      </div>

      {/* HIGHEST-COMPATIBILITY HIGH-RES FULL PRINT PREVIEW MODAL */}
      <AnimatePresence>
        {showPrintModal && (
          <div className="fixed inset-0 bg-stone-900/60 backdrop-blur-md z-50 overflow-y-auto no-print p-4 sm:p-6 md:p-8 flex items-center justify-center">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#FCFCFA] rounded-[36px] w-full max-w-[850px] shadow-2xl overflow-hidden border-2 border-stone-200 select-none max-h-[90vh] flex flex-col justify-between"
            >
              <div className="bg-[#FAF7F2] p-6 border-b border-[#ECE0D1] flex justify-between items-center">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-stone-850 flex items-center gap-2">
                    <Award className="text-[#DE6B48]" size={22} />
                    <span>Compile & Export Bilingual E-Book / PDF</span>
                  </h2>
                  <p className="text-xs text-stone-500 font-mono mt-0.5">Generates precise 1:1 educational cards per page sheets</p>
                </div>
                
                <button
                  id="btn-close-print-preview"
                  onClick={() => setShowPrintModal(false)}
                  className="bg-white hover:bg-slate-100 p-2 rounded-full border border-stone-300 font-mono font-bold text-xs shadow-xxs cursor-pointer"
                >
                  Close / 关闭
                </button>
              </div>

              {/* Explanatory tips */}
              <div className="bg-amber-50 rounded-2xl m-6 p-4 border border-amber-200 text-xs text-[#8D6E63] font-semibold leading-relaxed space-y-1">
                <p className="font-black text-amber-800">💡 Dynamic E-Book Export instructions / PDF保存与打印说明：</p>
                <p>1. Clicking the "Open Print Dialog" button below replaces the page visuals with the crisp vector print album.</p>
                <p>2. Select <strong className="text-amber-900">"Save as PDF" (另存为PDF)</strong> as your printer destination.</p>
                <p>3. Set Layout to <strong className="text-amber-900">"Portrait" (纵向)</strong>, paper size to <strong className="text-amber-900">A4 or Letter</strong>, margins to <strong className="text-amber-900">"None" (无)</strong>, and must check <strong className="text-amber-900">"Background graphics" (背景图形)</strong> to preserve the high-end Morandi colors and skin textures!</p>
              </div>

              <div className="flex-1 overflow-y-auto px-6 space-y-4">
                <span className="text-[10px] uppercase font-mono font-black text-slate-400 block tracking-widest text-center">EPages Compilation Pack (10 Sheets total) / 画册分页打包预估</span>
                
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3.5">
                  {/* Miniature previews */}
                  {Array.from({ length: 10 }).map((_, i) => {
                    const pageNo = String(i + 1).padStart(2, '0');
                    return (
                      <div key={`preview-p-${i}`} className="bg-white p-3 rounded-2xl border border-stone-200 text-center space-y-1.5 shadow-xxs">
                        <span className="font-mono text-[9px] text-[#DE6B48] font-black block">SHEET {pageNo}</span>
                        <div className="aspect-square bg-slate-50 border border-slate-150 rounded-xl flex items-center justify-center text-xl font-bold">
                          {i === 0 ? "📖" : i === 9 ? "🎵" : "👶"}
                        </div>
                        <span className="text-[9px] font-black text-stone-500 block truncate">
                          {i === 9 ? "Bilingual Song" : `Page ${pageNo}`}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-[#FAF7F2] p-5 border-t border-[#ECE0D1] flex flex-wrap gap-3 justify-end items-center">
                <span className="text-xs text-stone-400 font-mono font-bold">8K Ultra-Sharp Vector Layouts Connected</span>
                
                <button
                  id="btn-confirm-print"
                  onClick={() => {
                    soundSynth.playSuccessJingle();
                    setShowPrintModal(false);
                    // Slight delay to allow modal cleanup before print is triggered
                    setTimeout(() => {
                      window.print();
                    }, 350);
                  }}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-full font-black font-mono text-xs flex items-center gap-2 shadow-md hover:scale-103 transform transition-all cursor-pointer"
                >
                  <Printer size={15} />
                  <span>🖨️ OPEN PRINT & SAVE PDF / 启动双语画册打印</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* DEDICATED HIGH-RESOLUTION 1:1 PRINT-ONLY BOOK EXPORT CONTENT CONTAINER */}
      <div id="print-book-wrapper" className="hidden">
        {/* Page 1: Cover */}
        <div className="print-page bg-[#FFFDF9]">
          <div className="flex justify-between items-center pb-2 border-b border-stone-200">
            <span className="font-mono text-lg font-black text-[#DE6B48]">My First Body</span>
            <span className="font-mono text-lg font-black text-slate-400">Sheet No. 01 / 10</span>
          </div>
          <div className="flex-1 flex flex-col justify-center items-center text-center py-6 gap-6">
            <h1 className="text-4xl sm:text-5xl font-black text-stone-800 tracking-wide">
              MY FIRST BODY
            </h1>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#DE6B48] font-sans">
              我的第一本身体认知书
            </h2>
            <div className="w-60 h-60 border-4 border-stone-200 rounded-3xl bg-amber-50/20 flex items-center justify-center text-6xl shadow-sm">
              👶
            </div>
            <p className="text-sm font-semibold max-w-md text-stone-500 leading-relaxed">
              Bilingual early cognition photography cards about our wonderful bodies.
              <br />
              <span className="text-xs font-bold text-slate-400 mt-1 block">DK百科全书式精美编排 / 纯净温润摄影美学</span>
            </p>
          </div>
          <div className="flex justify-between items-center pt-2 border-t border-stone-200 text-xs font-mono font-bold text-stone-400">
            <span>PRINTED BILINGUAL PICTURE BOOK SERIES</span>
            <span>COZY MORANDI EDITION</span>
          </div>
        </div>

        {/* Dynamic sheets for remaining 8 organs + song */}
        {songLyrics.map((lyric, pIdx) => {
          const idxNo = String(pIdx + 2).padStart(2, '0');
          return (
            <div key={`print-page-${pIdx}`} className="print-page bg-[#FDFBF7]">
              <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                <span className="font-mono text-lg font-black text-[#DE6B48]">Sheet No. {idxNo} / 10</span>
                <span className="font-mono text-lg font-black text-slate-400">COGNITION FLASHCARDS</span>
              </div>
              <div className="flex-1 flex flex-col justify-center items-center text-center p-6 gap-5">
                <h2 className="text-3xl sm:text-4xl font-extrabold text-stone-850 uppercase tracking-tight">
                  {lyric.en.replace(/[^\w\s,\!]/g, '').trim()}
                </h2>
                <h3 className="text-2.5xl sm:text-3xl font-black text-slate-700">
                  {lyric.zh.replace(/[^\u4e00-\u9fa5\uff0c\u3002]/g, '').trim()}
                </h3>

                <div className="w-56 h-56 rounded-3xl border-4 border-dashed border-stone-200 bg-white shadow-xs flex items-center justify-center text-5xl">
                  {pIdx === 0 ? "👀" : pIdx === 1 ? "👂" : pIdx === 2 ? "👃" : pIdx === 3 ? "👄" : pIdx === 4 ? "🙌" : pIdx === 5 ? "肚子" : pIdx === 6 ? "🦵" : pIdx === 7 ? "👣" : "🎵"}
                </div>

                <div className="bg-[#FAF5EE] border border-[#ECD9BD] p-4 rounded-2xl w-full max-w-lg mt-2 text-left">
                  <p className="text-sm font-bold text-[#8D6E63] leading-relaxed">
                    DK Study Point: Explore and touch this segment together! Move, wiggle, feel, and appreciate your physical wellness!
                  </p>
                </div>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-slate-250 text-xs font-mono font-bold text-stone-400">
                <span>MATERNAL HEALTH & INFANT MAGAZINE ALBUM</span>
                <span>8K DIATONIC PRINT SCALE</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
