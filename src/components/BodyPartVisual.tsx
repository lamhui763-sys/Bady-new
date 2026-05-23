import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface VisualProps {
  id: string;
  interactive?: boolean;
  onActionTriggered?: (actionType: string) => void;
  accentColor: string;
}

export const BodyPartVisual: React.FC<VisualProps> = ({
  id,
  interactive = true,
  onActionTriggered,
  accentColor
}) => {
  // Local state for fun micro-animations
  const [isBlinking, setIsBlinking] = useState(false);
  const [mouthOpen, setMouthOpen] = useState(false);
  const [isSniffing, setIsSniffing] = useState(false);
  const [isWaving, setIsWaving] = useState(false);
  const [isTapping, setIsTapping] = useState(false);
  const [isKicking, setIsKicking] = useState(false);
  const [tummyTickled, setTummyTickled] = useState(false);
  const [soundWaves, setSoundWaves] = useState<number[]>([]);

  // Periodic blinking effect for eyes & cover
  useEffect(() => {
    if (id === 'eyes' || id === 'cover') {
      const interval = setInterval(() => {
        setIsBlinking(true);
        setTimeout(() => setIsBlinking(false), 180);
      }, 3500);
      return () => clearInterval(interval);
    }
  }, [id]);

  const handleInteract = (type: string) => {
    if (!interactive) return;
    if (onActionTriggered) onActionTriggered(type);

    switch (type) {
      case 'eyes':
        setIsBlinking(true);
        setTimeout(() => setIsBlinking(false), 200);
        break;
      case 'mouth':
        setMouthOpen(true);
        setTimeout(() => setMouthOpen(false), 1000);
        break;
      case 'nose':
        setIsSniffing(true);
        setTimeout(() => setIsSniffing(false), 800);
        break;
      case 'hands':
        setIsWaving(true);
        setTimeout(() => setIsWaving(false), 1200);
        break;
      case 'tummy':
        setTummyTickled(true);
        setTimeout(() => setTummyTickled(false), 1000);
        break;
      case 'legs':
        setIsKicking(true);
        setTimeout(() => setIsKicking(false), 800);
        break;
      case 'feet':
        setIsTapping(true);
        setTimeout(() => setIsTapping(false), 800);
        break;
      case 'ears':
        const newWave = Date.now();
        setSoundWaves(prev => [...prev.slice(-3), newWave]);
        setTimeout(() => {
          setSoundWaves(prev => prev.filter(w => w !== newWave));
        }, 1500);
        break;
    }
  };

  // Render SVG illustrations styled beautifully using nice Morandi color palettes
  switch (id) {
    case 'cover':
      return (
        <div 
          onClick={() => handleInteract('cover')}
          className="relative w-full h-full flex items-center justify-center bg-transparent"
        >
          <svg className="w-11/12 h-11/12 max-w-[280px]" viewBox="0 0 200 200" fill="none">
            {/* Soft Warm Studio Backdrop Glow */}
            <circle cx="100" cy="100" r="85" fill="#FBF8F3" />
            <circle cx="100" cy="100" r="80" fill="#FCF6EB" opacity="0.6" />
            
            {/* Cute Rounded Baby Face (Realistic Studio Warm Silhouette) */}
            <path d="M50 110C50 145 72.38 165 100 165C127.62 165 150 145 150 110C150 90 138 75 100 75C62 75 50 90 50 110Z" fill="#FBE1D1"/>
            
            {/* Plump Cheeks */}
            <circle cx="65" cy="130" r="14" fill="#FFB7B2" opacity="0.65" />
            <circle cx="135" cy="130" r="14" fill="#FFB7B2" opacity="0.65" />
            
            {/* Hair lock (naively cute) */}
            <path d="M100 75C95 62 105 50 100 45C93 48 95 62 100 75Z" fill="#8D6E63"/>
            
            {/* Cute Ears */}
            <circle cx="44" cy="115" r="10" fill="#F6C9BE" />
            <circle cx="44" cy="115" r="5" fill="#E8B0A3" />
            <circle cx="156" cy="115" r="10" fill="#F6C9BE" />
            <circle cx="156" cy="115" r="5" fill="#E8B0A3" />

            {/* Happy Eyes w/ Blinking */}
            {!isBlinking ? (
              <>
                <circle cx="80" cy="110" r="7" fill="#424242" />
                <circle cx="78" cy="108" r="2" fill="#FFFFFF" />
                <circle cx="120" cy="110" r="7" fill="#424242" />
                <circle cx="118" cy="108" r="2" fill="#FFFFFF" />
              </>
            ) : (
              <>
                <path d="M72 110Q80 115 88 110" stroke="#424242" strokeWidth="3" strokeLinecap="round" />
                <path d="M112 110Q120 115 128 110" stroke="#424242" strokeWidth="3" strokeLinecap="round" />
              </>
            )}

            {/* Rosy Nosey */}
            <ellipse cx="100" cy="122" rx="6" ry="4" fill="#E0837E" opacity="0.8"/>

            {/* Smiling Mouth */}
            <path d="M88 135Q100 147 112 135" stroke="#E57373" strokeWidth="4.5" strokeLinecap="round" fill="none" />
            
            {/* Colorful child spots */}
            <circle cx="30" cy="50" r="8" fill="#FFD166" opacity="0.7" />
            <circle cx="170" cy="60" r="6" fill="#06D6A0" opacity="0.6" />
            <circle cx="160" cy="160" r="10" fill="#118AB2" opacity="0.5" />
            <circle cx="40" cy="170" r="7" fill="#EF476F" opacity="0.6" />
          </svg>
          
          <div className="absolute top-2 right-2 bg-yellow-100 text-yellow-800 text-[10px] font-bold px-2 py-0.5 rounded-full shadow-xs">
            COVER / 封面
          </div>
        </div>
      );

    case 'eyes':
      return (
        <div 
          onClick={() => handleInteract('eyes')}
          className="relative w-full h-full flex flex-col items-center justify-center cursor-pointer select-none"
        >
          <div className="relative w-5/6 h-5/6 max-w-[240px] flex items-center justify-center">
            <svg viewBox="0 0 200 150" fill="none" className="w-full h-full">
              {/* Eye Shapes Background */}
              <circle cx="100" cy="75" r="65" fill="#E3F2FD" opacity="0.5" />
              
              {/* Left Eye Container */}
              <g transform="translate(10, 0)">
                {/* Outer Sclera */}
                <path d="M20 75Q50 35 80 75Q50 115 20 75Z" fill="#FFFFFF" stroke="#BBDEFB" strokeWidth="2" />
                {/* Iris */}
                <circle cx="50" cy="75" r="18" fill={accentColor} />
                <circle cx="50" cy="75" r="11" fill="#2C3E50" />
                {/* Twinkles */}
                <circle cx="46" cy="71" r="4" fill="#FFFFFF" />
                <circle cx="54" cy="79" r="1.5" fill="#FFFFFF" />

                <AnimatePresence>
                  {isBlinking && (
                    <motion.path 
                      initial={{ scaleY: 0 }}
                      animate={{ scaleY: 1 }}
                      exit={{ scaleY: 0 }}
                      d="M20 75Q50 35 80 75Q50 115 20 75Z" 
                      fill="#FBE1D1" 
                    />
                  )}
                </AnimatePresence>
              </g>

              {/* Right Eye Container */}
              <g transform="translate(110, 0)">
                {/* Outer Sclera */}
                <path d="M10 75Q40 35 70 75Q40 115 10 75Z" fill="#FFFFFF" stroke="#BBDEFB" strokeWidth="2" />
                {/* Iris */}
                <circle cx="40" cy="75" r="18" fill={accentColor} />
                <circle cx="40" cy="75" r="11" fill="#2C3E50" />
                {/* Twinkles */}
                <circle cx="36" cy="71" r="4" fill="#FFFFFF" />
                <circle cx="44" cy="79" r="1.5" fill="#FFFFFF" />

                <AnimatePresence>
                  {isBlinking && (
                    <motion.path 
                      initial={{ scaleY: 0 }}
                      animate={{ scaleY: 1 }}
                      exit={{ scaleY: 0 }}
                      d="M10 75Q40 35 70 75Q40 115 10 75Z" 
                      fill="#FBE1D1" 
                    />
                  )}
                </AnimatePresence>
              </g>
              
              {/* Long cute eyelashes */}
              <path d="M35 50L25 40" stroke="#4A5568" strokeWidth="3" strokeLinecap="round" />
              <path d="M60 48L60 36" stroke="#4A5568" strokeWidth="3" strokeLinecap="round" />
              <path d="M140 48L140 36" stroke="#4A5568" strokeWidth="3" strokeLinecap="round" />
              <path d="M165 50L175 40" stroke="#4A5568" strokeWidth="3" strokeLinecap="round" />

              {/* Dotted indicator line */}
              {interactive && (
                <path d="M100 15L100 50" stroke="#718096" strokeWidth="2" strokeDasharray="4 4" />
              )}
            </svg>
          </div>
          <p className="text-[11px] text-gray-400 font-mono select-none">Tap to toggle blink / 点击眨眼</p>
        </div>
      );

    case 'ears':
      return (
        <div 
          onClick={() => handleInteract('ears')}
          className="relative w-full h-full flex flex-col items-center justify-center cursor-pointer select-none"
        >
          <div className="relative w-5/6 h-5/6 max-w-[240px] flex items-center justify-center">
            <svg viewBox="0 0 200 150" fill="none" className="w-full h-full">
              {/* Clean soft background circle */}
              <circle cx="100" cy="75" r="62" fill="#FCEBF5" opacity="0.6"/>
              
              {/* Left Ear silhouette */}
              <g transform="translate(15, 0)">
                {/* Head side outline */}
                <path d="M120 20C120 20 120 130 120 130" stroke="#E2E8F0" strokeWidth="4" strokeLinecap="round"/>
                
                {/* Beautiful Outer Ear Cup */}
                <path d="M118 45C85 40 45 65 55 100C60 115 85 120 105 110" fill="#FBE1D1" stroke="#ECA1C4" strokeWidth="3"/>
                {/* Soft inner cartilage folds */}
                <path d="M105 58C85 55 68 75 75 92C78 100 95 102 100 95" fill="none" stroke="#D392B5" strokeWidth="2.5" strokeLinecap="round"/>
                <path d="M110 80Q92 82 92 95" fill="none" stroke="#D392B5" strokeWidth="2.5" strokeLinecap="round"/>
              </g>

              {/* Sparking audio waves on click */}
              {soundWaves.map((wave, i) => (
                <g key={wave}>
                  <circle 
                    cx="45" 
                    cy="75" 
                    r={25 + i * 20} 
                    stroke={accentColor} 
                    strokeWidth="2" 
                    fill="none" 
                    strokeDasharray="5 5"
                    style={{
                      opacity: 1 - (i * 0.3),
                      animation: 'ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite'
                    }}
                  />
                </g>
              ))}
            </svg>
          </div>
          <p className="text-[11px] text-gray-400 font-mono">Tap to hear melodic music / 点击听听看</p>
        </div>
      );

    case 'nose':
      return (
        <div 
          onClick={() => handleInteract('nose')}
          className="relative w-full h-full flex flex-col items-center justify-center cursor-pointer select-none"
        >
          <div className="relative w-5/6 h-5/6 max-w-[240px] flex items-center justify-center">
            <svg viewBox="0 0 200 150" fill="none" className="w-full h-full">
              <circle cx="100" cy="75" r="62" fill="#EAF3E6" opacity="0.6" />
              
              {/* Face silhouette */}
              <path d="M50 75Q100 50 150 75" stroke="#E2E8F0" strokeWidth="4" opacity="0.4"/>
              
              {/* Little cute Button Nose */}
              <motion.g
                animate={isSniffing ? { 
                  scale: [1, 1.15, 0.95, 1.05, 1],
                  y: [0, -3, 2, -1, 0]
                } : {}}
                transition={{ duration: 0.6 }}
              >
                {/* Bridge of Nose */}
                <path d="M100 35C97 35 91 55 91 72C91 80 95 86 100 86C105 86 109 80 109 72C109 55 103 35 100 35Z" fill="#FBE1D1"/>
                
                {/* Nose Tip Button Overlay */}
                <ellipse cx="100" cy="75" rx="14" ry="11" fill="#FFB1A2" />
                <ellipse cx="96" cy="72" rx="4" ry="2" fill="#FFFFFF" opacity="0.6" />
                
                {/* Cheek highlights */}
                <circle cx="65" cy="85" r="10" fill="#FFCDD2" opacity="0.5"/>
                <circle cx="135" cy="85" r="10" fill="#FFCDD2" opacity="0.5"/>

                {/* Sniff lines */}
                {isSniffing && (
                  <>
                    <path d="M74 65Q70 60 76 55" stroke={accentColor} strokeWidth="2.5" strokeLinecap="round" fill="none" />
                    <path d="M126 65Q130 60 124 55" stroke={accentColor} strokeWidth="2.5" strokeLinecap="round" fill="none" />
                    <path d="M100 100V110" stroke={accentColor} strokeWidth="2.5" strokeLinecap="round" />
                  </>
                )}
              </motion.g>
            </svg>
          </div>
          <p className="text-[11px] text-gray-400 font-mono">Sniff! Sniff! Touch me! / 点击小鼻子</p>
        </div>
      );

    case 'mouth':
      return (
        <div 
          onClick={() => handleInteract('mouth')}
          className="relative w-full h-full flex flex-col items-center justify-center cursor-pointer select-none"
        >
          <div className="relative w-5/6 h-5/6 max-w-[240px] flex items-center justify-center">
            <svg viewBox="0 0 200 150" fill="none" className="w-full h-full">
              <circle cx="100" cy="75" r="62" fill="#FFEFE9" opacity="0.7"/>

              <g transform="translate(100, 75)">
                {/* Mouth cavity container */}
                <motion.path
                  animate={mouthOpen ? {
                    d: [
                      "M -45,0 Q 0,-3 45,0 Q 40,-15 0,-15 Q -40,-15 -45,0", // normal
                      "M -45,-5 Q 0,2 45,-5 Q 35,42 0,42 Q -35,42 -45,-5", // open wide
                      "M -45,0 Q 0,-3 45,0 Q 40,8 0,10 Q -40,8 -45,0", // slightly happy smile
                      "M -45,0 Q 0,-3 45,0 Q 40,-15 0,-15 Q -40,-15 -45,0" // loop end
                    ]
                  } : {
                    d: "M -45,-4 Q 0,5 45,-4 Q 40,16 0,18 Q -40,16 -45,-4"
                  }}
                  transition={{ duration: 1.2, ease: "easeInOut" }}
                  fill={mouthOpen ? "#881B1B" : "#D32F2F"}
                  stroke="#FF8A65"
                  strokeWidth="3.5"
                />

                {/* Cute baby teeth (ONLY visible when mouth is open) */}
                {mouthOpen && (
                  <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ delay: 0.1 }}
                  >
                    {/* Top Teeth */}
                    <path d="M -18,-1 L -14,5 L -10,-1 M 10,-1 L 14,5 L 18,-1" fill="#FFFFFF" stroke="#CCCCCC" strokeWidth="1" />
                    {/* Tiny Red Tongue */}
                    <path d="M -20,18 C -20,18 -10,38 0,38 C 10,38 20,18 20,18 Q 0,24 -20,18Z" fill="#FF8A80" />
                  </motion.g>
                )}

                {/* Cheek dimples */}
                <circle cx="-55" cy="-5" r="4" fill="#FFA726" opacity="0.6" />
                <circle cx="55" cy="-5" r="4" fill="#FFA726" opacity="0.6" />
              </g>
              
              {/* Sparkles / Sing notes when singing or laughing */}
              {mouthOpen && (
                <>
                  <circle cx="45" cy="40" r="3" fill="#FFC107" />
                  <path d="M150 45Q155 35 162 40" stroke="#FF5722" strokeWidth="2" fill="none" />
                  <circle cx="160" cy="55" r="2.5" fill="#4CAF50" />
                </>
              )}
            </svg>
          </div>
          <p className="text-[11px] text-gray-400 font-mono">Ahh! Open wide! / 点击大嘴巴唱支歌</p>
        </div>
      );

    case 'hands':
      return (
        <div 
          onClick={() => handleInteract('hands')}
          className="relative w-full h-full flex flex-col items-center justify-center cursor-pointer select-none"
        >
          <div className="relative w-5/6 h-5/6 max-w-[240px] flex items-center justify-center">
            <svg viewBox="0 0 200 150" fill="none" className="w-full h-full">
              <circle cx="100" cy="75" r="62" fill="#FDFEEF" opacity="0.8"/>
              
              {/* Hand wiggling motion g */}
              <motion.g
                animate={isWaving ? {
                  rotate: [0, -15, 12, -15, 12, 0],
                  x: [0, -6, 6, -6, 4, 0],
                  transformOrigin: "100px 110px"
                } : {}}
                transition={{ duration: 1.0 }}
              >
                {/* Plump Wrist */}
                <path d="M 85 140 C 85 110 88 100 88 100 L 112 100 C 112 100 115 110 115 140Z" fill="#FBE1D1" />
                
                {/* Palm Base */}
                <path d="M 78 100 C 70 100 68 76 78 76 L 122 76 C 132 76 130 100 122 100 Z" fill="#FBE1D1" />
                
                {/* Cute Thick Chubby Fingers (5 baby sausages!) */}
                {/* 1. Thumb */}
                <path d="M 72 88C60 88 58 76 72 74C78 74 76 83 72 88Z" fill="#FBE1D1" stroke="#F6C9BE" strokeWidth="1"/>
                {/* 2. Index */}
                <rect x="76" y="44" width="10" height="34" rx="5" fill="#FBE1D1" stroke="#F6C9BE" strokeWidth="1"/>
                {/* 3. Middle */}
                <rect x="88" y="38" width="10" height="40" rx="5" fill="#FBE1D1" stroke="#F6C9BE" strokeWidth="1"/>
                {/* 4. Ring */}
                <rect x="100" y="41" width="10" height="37" rx="5" fill="#FBE1D1" stroke="#F6C9BE" strokeWidth="1"/>
                {/* 5. Pinky */}
                <rect x="112" y="49" width="9" height="29" rx="4.5" fill="#FBE1D1" stroke="#F6C9BE" strokeWidth="1"/>

                {/* Palm Creases */}
                <path d="M 86 92 Q 100 84 108 94" stroke="#E5BEB5" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M 84 82 Q 95 84 114 78" stroke="#E5BEB5" strokeWidth="2.5" strokeLinecap="round" />
              </motion.g>

              {/* Wave lines when waving */}
              {isWaving && (
                <>
                  <path d="M45 40 Q35 55 45 70" stroke={accentColor} strokeWidth="3" strokeLinecap="round" fill="none" />
                  <path d="M155 40 Q165 55 155 70" stroke={accentColor} strokeWidth="3" strokeLinecap="round" fill="none" />
                </>
              )}
            </svg>
          </div>
          <p className="text-[11px] text-gray-400 font-mono">Wave! Wave! Clap! / 摸摸小手挥挥手</p>
        </div>
      );

    case 'tummy':
      return (
        <div 
          onClick={() => handleInteract('tummy')}
          className="relative w-full h-full flex flex-col items-center justify-center cursor-pointer select-none"
        >
          <div className="relative w-5/6 h-5/6 max-w-[240px] flex items-center justify-center">
            <svg viewBox="0 0 200 150" fill="none" className="w-full h-full">
              <circle cx="100" cy="75" r="62" fill="#ECEFF1" opacity="0.6"/>

              {/* Big round soft belly */}
              <motion.g
                animate={tummyTickled ? {
                  scale: [1, 1.08, 0.94, 1.03, 1],
                  rotate: [0, -3, 3, -2, 0]
                } : {}}
                transition={{ duration: 0.8 }}
                style={{ transformOrigin: '100px 75px' }}
              >
                {/* Outer tummy flesh shape */}
                <circle cx="100" cy="75" r="50" fill="#FBE1D1"/>
                
                {/* Highlights */}
                <path d="M72 50 A 35 35 0 0 1 128 50" stroke="#FFFFFF" strokeWidth="3" opacity="0.4" strokeLinecap="round" />
                
                {/* Charming swirl Belly Button / 肚脐眼 */}
                <path d="M96 74 C96 70, 104 70, 104 74 C104 77, 99 77, 99 75 C99 74, 101 73, 102 73" 
                  stroke="#DE9E36" strokeWidth="2.5" strokeLinecap="round" fill="none" />

                {/* Tickle zones ripples */}
                {tummyTickled && (
                  <>
                    <path d="M60 75Q52 70 60 65" stroke="#FF5722" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                    <path d="M140 75Q148 70 140 65" stroke="#FF5722" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                    <circle cx="100" cy="115" r="6" fill="#03A9F4" opacity="0.5" />
                    <circle cx="94" cy="112" r="2.5" fill="#03A9F4" opacity="0.3" />
                  </>
                )}
              </motion.g>
            </svg>
          </div>
          <p className="text-[11px] text-gray-400 font-mono">Tickle me! Giggles incoming / 挠挠肚子哈大笑</p>
        </div>
      );

    case 'legs':
      return (
        <div 
          onClick={() => handleInteract('legs')}
          className="relative w-full h-full flex flex-col items-center justify-center cursor-pointer select-none"
        >
          <div className="relative w-5/6 h-5/6 max-w-[240px] flex items-center justify-center">
            <svg viewBox="0 0 200 150" fill="none" className="w-full h-full">
              <circle cx="100" cy="75" r="62" fill="#E0F2F1" opacity="0.6"/>

              {/* Chubby little legs with knees */}
              <motion.g
                animate={isKicking ? {
                  y: [0, -25, 10, -5, 0],
                  rotate: [0, 8, -6, 2, 0],
                  transformOrigin: "100px 30px"
                } : {}}
                transition={{ duration: 0.7 }}
              >
                {/* Diaper band bottom */}
                <path d="M 60 20 L 140 20 C 140 20, 130 50, 100 50 C 70 50, 60 20, 60 20 Z" fill="#E2E8F0" />
                
                {/* Thigh Left */}
                <path d="M 68 40 C 60 70, 70 100, 80 100 C 90 100, 88 70, 88 40" fill="#FBE1D1" stroke="#E0F2F1" strokeWidth="1" />
                {/* Knee Left */}
                <ellipse cx="78" cy="98" rx="8" ry="6" fill="#FFC4B3" />

                {/* Thigh Right */}
                <path d="M 112 40 C 112 70, 110 100, 120 100 C 130 100, 140 70, 132 40" fill="#FBE1D1" stroke="#E0F2F1" strokeWidth="1" />
                {/* Knee Right */}
                <ellipse cx="122" cy="98" rx="8" ry="6" fill="#FFC4B3" />
                
                {/* Tiny little ankles & calves visible */}
                <path d="M 72 100 L 75 125 L 82 124 L 84 100" fill="#FBE1D1" />
                <path d="M 116 100 L 118 125 L 125 124 L 128 100" fill="#FBE1D1" />
              </motion.g>

              {/* Stomp sparks */}
              {isKicking && (
                <>
                  <circle cx="68" cy="135" r="5" fill="#80CBC4" />
                  <circle cx="132" cy="135" r="5" fill="#80CBC4" />
                  <path d="M100 120 L100 135" stroke="#26A69A" strokeWidth="2.5" strokeLinecap="round"/>
                </>
              )}
            </svg>
          </div>
          <p className="text-[11px] text-gray-400 font-mono">Jump! Stomp! Stretchy legs / 双腿跑跑跳跳高</p>
        </div>
      );

    case 'feet':
      return (
        <div 
          onClick={() => handleInteract('feet')}
          className="relative w-full h-full flex flex-col items-center justify-center cursor-pointer select-none"
        >
          <div className="relative w-5/6 h-5/6 max-w-[240px] flex items-center justify-center">
            <svg viewBox="0 0 200 150" fill="none" className="w-full h-full">
              <circle cx="100" cy="75" r="62" fill="#F3E5F5" opacity="0.6"/>

              {/* Two cute feet wiggling toes */}
              <motion.g
                animate={isTapping ? {
                  scale: [1, 1.1, 0.95, 1.05, 1],
                  y: [0, -10, 5, -2, 0]
                } : {}}
                transition={{ duration: 0.6 }}
                style={{ transformOrigin: "100px 110px" }}
              >
                {/* Left Foot Sole */}
                <g transform="translate(45, 10)">
                  {/* Foot Outline */}
                  <path d="M 18 100 C 5 100, 2 75, 5 60 C 8 40, 22 30, 32 30 C 44 30, 42 55, 38 75 C 34 95, 28 100, 18 100 Z" fill="#FBE1D1" />
                  
                  {/* Chubby Heel pad */}
                  <circle cx="19" cy="85" r="10" fill="#F5CBE1" opacity="0.3"/>

                  {/* 5 Plump delicious baby Toes! */}
                  <circle cx="28" cy="22" r="5.5" fill="#FBE1D1" /> {/* Big toe */}
                  <circle cx="20" cy="20" r="4.5" fill="#FBE1D1" />
                  <circle cx="13" cy="22" r="4" fill="#FBE1D1" />
                  <circle cx="7" cy="26" r="3.5" fill="#FBE1D1" />
                  <circle cx="3" cy="33" r="3" fill="#FBE1D1" /> {/* Pinky toe */}
                </g>

                {/* Right Foot Sole */}
                <g transform="translate(105, 10)">
                  {/* Foot Outline (symmetric) */}
                  <path d="M 32 100 C 45 100, 48 75, 45 60 C 42 40, 28 30, 18 30 C 6 30, 8 55, 12 75 C 16 95, 22 100, 32 100 Z" fill="#FBE1D1" />
                  
                  {/* Chubby Heel pad */}
                  <circle cx="31" cy="85" r="10" fill="#F5CBE1" opacity="0.3"/>

                  {/* 5 Plump delicious baby Toes! */}
                  <circle cx="22" cy="22" r="5.5" fill="#FBE1D1" /> {/* Big toe */}
                  <circle cx="30" cy="20" r="4.5" fill="#FBE1D1" />
                  <circle cx="37" cy="22" r="4" fill="#FBE1D1" />
                  <circle cx="43" cy="26" r="3.5" fill="#FBE1D1" />
                  <circle cx="47" cy="33" r="3" fill="#FBE1D1" /> {/* Pinky toe */}
                </g>
              </motion.g>

              {/* Water splashes or dust tapping animation */}
              {isTapping && (
                <>
                  <path d="M 28 115 Q 18 125 15 110" stroke={accentColor} strokeWidth="2.5" strokeLinecap="round" fill="none" />
                  <path d="M 172 115 Q 182 125 185 110" stroke={accentColor} strokeWidth="2.5" strokeLinecap="round" fill="none" />
                </>
              )}
            </svg>
          </div>
          <p className="text-[11px] text-gray-400 font-mono">Tap, tap! Stomp, splash! / 啪嗒啪嗒踢水花</p>
        </div>
      );

    default:
      return null;
  }
};
