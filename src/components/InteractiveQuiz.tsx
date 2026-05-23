import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BookPage } from '../types';
import { bookPages } from '../data';
import { soundSynth } from '../utils/SoundManager';
import { speechSynth } from '../utils/SpeechManager';
import { 
  Trophy, 
  RotateCcw, 
  Sparkles, 
  Smile, 
  Volume2, 
  VolumeX, 
  CheckCircle2, 
  HelpCircle,
  Ribbon
} from 'lucide-react';

interface InteractiveQuizProps {
  onBackToGrid: () => void;
}

export const InteractiveQuiz: React.FC<InteractiveQuizProps> = ({ onBackToGrid }) => {
  // Extract 8 core body parts, omitting front cover
  const quizPages = bookPages.filter((page) => page.id !== 'cover');
  
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [questions, setQuestions] = useState<BookPage[]>([]);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [attempts, setAttempts] = useState<number>(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [quizFinished, setQuizFinished] = useState<boolean>(false);
  const [userName, setUserName] = useState<string>('');
  
  // Custom canvas particles confetti logic
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const particles = useRef<any[]>([]);

  // Sound Synth and Speeches on entry
  const startQuiz = () => {
    soundSynth.playHappy();
    // Shuffle questions
    const shuffled = [...quizPages].sort(() => Math.random() - 0.5);
    setQuestions(shuffled);
    setCurrentIdx(0);
    setScore(0);
    setAttempts(0);
    setSelectedId(null);
    setIsCorrect(null);
    setQuizFinished(false);
    setIsPlaying(true);
    triggerAudioQuestion(shuffled[0]);
  };

  const triggerAudioQuestion = (targetPage: BookPage) => {
    if (!targetPage) return;
    
    // Clear speaking first
    speechSynth.stop();

    const voicePromptEn = `Can you find my ${targetPage.titleEn}?`;
    const voicePromptZh = `你能找到我的${targetPage.titleZh}吗？`;

    speechSynth.speak(voicePromptEn, 'en', {
      rate: 0.85,
      pitch: 1.15,
      onEnd: () => {
        setTimeout(() => {
          speechSynth.speak(voicePromptZh, 'zh', { rate: 0.95, pitch: 1.15 });
        }, 400);
      }
    });
  };

  const repeatQuestion = () => {
    soundSynth.playPop();
    triggerAudioQuestion(questions[currentIdx]);
  };

  const handlePageSelect = (page: BookPage) => {
    if (isCorrect !== null) return; // wait till next question triggers
    
    setSelectedId(page.id);
    const target = questions[currentIdx];

    if (page.id === target.id) {
      // CORRECT CHOICE!
      soundSynth.playCorrect();
      setIsCorrect(true);
      setScore(prev => prev + 1);
      setAttempts(prev => prev + 1);
      spawnParticles();

      // Fun speak praise!
      const praiseEn = `Yes! That is my ${target.titleEn}! You are so smart!`;
      const praiseZh = `真棒！这就是我的${target.titleZh}！你太聪明啦！`;

      speechSynth.speak(praiseEn, 'en', {
        rate: 0.9,
        pitch: 1.2,
        onEnd: () => {
          setTimeout(() => {
            speechSynth.speak(praiseZh, 'zh', { rate: 1.0, pitch: 1.15 });
          }, 300);
        }
      });

      // Move forward after 3.2 seconds delay for sensory absorption
      setTimeout(() => {
        if (currentIdx + 1 < questions.length) {
          setCurrentIdx(prev => prev + 1);
          setSelectedId(null);
          setIsCorrect(null);
          triggerAudioQuestion(questions[currentIdx + 1]);
        } else {
          // Play victorious fanfare!
          soundSynth.playSuccessJingle();
          setQuizFinished(true);
          speechSynth.speak("Wow! Look at you! You know all my body parts! Let's get your certificate!", 'en');
        }
      }, 3500);

    } else {
      // INCORRECT CHOICE
      soundSynth.playIncorrect();
      setIsCorrect(false);
      setAttempts(prev => prev + 1);

      const tryAgainEn = `Oops! That is my ${page.titleEn}. Let's find my ${target.titleEn}! Try again!`;
      const tryAgainZh = `哎呀，这是我的${page.titleZh}。让我们找找${target.titleZh}吧！再试一次！`;

      speechSynth.speak(tryAgainEn, 'en', {
        rate: 0.85,
        onEnd: () => {
          setTimeout(() => {
            speechSynth.speak(tryAgainZh, 'zh', { rate: 1.0 });
          }, 300);
        }
      });

      // Allow retry after 2.8 seconds
      setTimeout(() => {
        setSelectedId(null);
        setIsCorrect(null);
      }, 2800);
    }
  };

  // Particles animation core logic
  const spawnParticles = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Standard high-density particles
    for (let i = 0; i < 75; i++) {
      particles.current.push({
        x: canvas.width / 2 + (Math.random() - 0.5) * 80,
        y: canvas.height / 3 + (Math.random() - 0.5) * 60,
        color: ['#FF1744', '#00E676', '#29B6F6', '#FFEA00', '#D500F9', '#FF9100'][Math.floor(Math.random() * 6)],
        radius: Math.random() * 6 + 3,
        dx: (Math.random() - 0.5) * 12,
        dy: -Math.random() * 12 - 4,
        gravity: 0.25,
        alpha: 1,
        decay: Math.random() * 0.015 + 0.01
      });
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    // Resize canvas
    canvas.width = canvas.parentElement?.clientWidth || 600;
    canvas.height = canvas.parentElement?.clientHeight || 450;

    const render = () => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.current.forEach((p, idx) => {
        p.x += p.dx;
        p.y += p.dy;
        p.dy += p.gravity;
        p.alpha -= p.decay;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fill();

        if (p.alpha <= 0) {
          particles.current.splice(idx, 1);
        }
      });

      animationFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isPlaying]);

  return (
    <div className="w-full max-w-[700px] flex flex-col items-center select-none relative bg-transparent min-h-[460px]">
      
      {/* Absolute floating Confetti Canvas */}
      {isPlaying && (
        <canvas 
          ref={canvasRef} 
          className="absolute inset-0 pointer-events-none z-50 w-full h-full"
        />
      )}

      <AnimatePresence mode="wait">
        
        {/* VIEW 1: Invitation / Start Screen */}
        {!isPlaying && (
          <motion.div
            key="start-screen"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full text-center bg-white p-6 sm:p-10 rounded-3xl border border-dashed border-amber-200 shadow-xl flex flex-col items-center"
          >
            <div className="w-20 h-20 bg-amber-50 text-amber-500 rounded-full flex items-center justify-center mb-4 border border-amber-200 shadow-inner">
              <Trophy size={40} className="animate-bounce" />
            </div>
            
            <h2 className="text-2xl sm:text-3xl font-black text-[#DE9E36] tracking-tight">
              Body Explorer Game!
            </h2>
            <p className="text-base sm:text-lg font-bold text-slate-500 mt-1">
              寻找小身体器官大冒险!
            </p>

            <p className="text-xs sm:text-sm font-medium text-slate-400 mt-4 max-w-[420px] leading-relaxed select-text">
              Listen to the cute voice questions in English and Chinese, explore the physical drawings, and select the correct organs to earn your Master Certificate!
              <br />
              听到中英文提示音后，在卡片上点击对应的身体部位，通关就能获得身体达人证书喔！
            </p>

            <motion.button
              id="start-quiz-btn"
              onClick={startQuiz}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="mt-8 px-8 py-4 bg-amber-400 hover:bg-amber-500 text-white font-black rounded-2xl shadow-lg border border-amber-300 transition-all text-base sm:text-lg tracking-wide flex items-center gap-2"
            >
              <Sparkles size={20} />
              <span>Let's Play! / 马上开始！</span>
            </motion.button>
          </motion.div>
        )}

        {/* VIEW 2: Active Question Board */}
        {isPlaying && !quizFinished && (
          <motion.div
            key="quiz-screen"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="w-full flex flex-col"
          >
            {/* Header Status Bar (Progress, repeats, quit) */}
            <div className="flex justify-between items-center mb-4 bg-[#F2ECE4]/70 px-4 py-2 rounded-full border border-amber-100/50">
              <span className="text-xs font-mono font-bold text-slate-600">
                QUESTION: <span className="text-amber-600">{currentIdx + 1}</span> / 8
              </span>
              
              <div className="flex items-center gap-2">
                <button
                  id="repeat-audio-btn"
                  onClick={repeatQuestion}
                  className="p-1 px-3 bg-white text-xs font-bold text-slate-600 rounded-full border border-slate-200 hover:bg-slate-100 flex items-center gap-1 shadow-2xs"
                >
                  <Volume2 size={13} className="text-amber-500" />
                  <span>Repeat Sound / 听提示音</span>
                </button>
                <button
                  id="quit-quiz-btn"
                  onClick={() => {
                    speechSynth.stop();
                    setIsPlaying(false);
                  }}
                  className="text-xs font-bold text-red-500 hover:underline px-2"
                >
                  Quit / 退出
                </button>
              </div>
            </div>

            {/* Speaking voice balloon text prompt */}
            <div className="mb-6 bg-amber-50/80 p-5 rounded-2xl border border-amber-200 text-center relative shadow-sm">
              <h3 className="text-lg sm:text-xl font-black text-amber-800 animate-pulse">
                "Where is my <span className="underline decoration-wavy decoration-teal-400">{questions[currentIdx]?.titleEn}</span>?"
              </h3>
              <p className="text-sm sm:text-base font-bold text-slate-500 mt-1">
                “我的 <span className="text-teal-600">{questions[currentIdx]?.titleZh}</span> 在哪里呢？”
              </p>

              {/* Instant feedback alerts */}
              {isCorrect !== null && (
                <div className={`absolute inset-0 rounded-2xl flex items-center justify-center p-4 ${isCorrect ? 'bg-green-100/95 text-green-800' : 'bg-red-50/95 text-red-800'}`}>
                  {isCorrect ? (
                    <div className="flex items-center gap-2 animate-bounce">
                      <Smile size={24} className="text-green-500 animate-spin" />
                      <span className="text-base font-black">That's Right! 太棒啦！🎉</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 animate-shake">
                      <HelpCircle size={22} className="text-red-500" />
                      <span className="text-sm font-bold">Oh, that's not it! 再试一下吧！💪</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* 3x3 Card Choices snug layout (No Labels, kid must identify by pictures!) */}
            <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1.5 rounded-2xl overflow-hidden border border-slate-200 max-w-[500px] mx-auto w-full aspect-square shadow-sm">
              {quizPages.map((page) => {
                const isSelected = selectedId === page.id;
                const overlayColor = isCorrect === true && isSelected
                  ? 'bg-green-500/15 border-green-400'
                  : isCorrect === false && isSelected
                  ? 'bg-red-500/15 border-red-400'
                  : '';

                return (
                  <motion.div
                    key={page.id}
                    onClick={() => handlePageSelect(page)}
                    whileHover={{ scale: isCorrect === null ? 1.025 : 1 }}
                    whileTap={{ scale: 0.98 }}
                    className={`col-span-1 aspect-square relative ${page.bgColor} border border-slate-200/50 cursor-pointer overflow-hidden p-2 flex flex-col items-center justify-center ${overlayColor}`}
                  >
                    {/* Simplified graphics without titles for deep cognitive testing */}
                    <div className="w-11/12 h-11/12 pointer-events-none flex items-center justify-center">
                      <div className="w-full h-full transform scale-90">
                        {/* Dynamic representation of part */}
                        <div className="text-3xl text-center select-none opacity-40 absolute top-2 right-2">
                          {page.emoji}
                        </div>
                        <div className="w-11/12 h-11/12 mx-auto flex items-center justify-center">
                          {/* Inner Visual */}
                          <div className="w-full h-full max-w-[100px] pointer-events-none mt-2">
                            {page.id === 'eyes' && <circle cx="50" cy="50" r="20" fill={page.accentColor} className="opacity-75" />}
                            <span className="text-4xl filter saturate-75">{page.emoji}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Fun decorative visual indicator dots on correct answer */}
                    {isCorrect !== null && isSelected && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/5">
                        {isCorrect ? (
                          <div className="bg-green-500 text-white rounded-full p-2.5 shadow-md">
                            <CheckCircle2 size={22} />
                          </div>
                        ) : (
                          <div className="bg-red-500 text-white rounded-full p-2.5 shadow-md">
                            <HelpCircle size={22} />
                          </div>
                        )}
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>

            {/* Score tracker progress dots */}
            <div className="mt-6 flex justify-center gap-2">
              {questions.map((_, idx) => (
                <div 
                  key={idx}
                  className={`h-3 w-3 rounded-full transition-all duration-300 ${idx < currentIdx ? 'bg-green-400 scale-100' : idx === currentIdx ? 'bg-amber-400 w-6 scale-105' : 'bg-slate-200'}`}
                />
              ))}
            </div>

          </motion.div>
        )}

        {/* VIEW 3: Celebratory Certificate of Achievement! */}
        {quizFinished && (
          <motion.div
            key="certificate-screen"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full flex flex-col items-center"
          >
            {/* The Certificate Paper card */}
            <div className="w-full max-w-[550px] bg-[#FAF8F3] border-[12px] border-amber-300 p-6 sm:p-10 rounded-3xl text-center relative shadow-2xl overflow-hidden">
              {/* Retro laurel, stars decoration overlay */}
              <div className="absolute -top-10 -right-10 w-36 h-36 bg-yellow-400/10 rounded-full" />
              <div className="absolute -bottom-10 -left-10 w-36 h-36 bg-amber-400/10 rounded-full" />

              {/* Award Medal graphic badge */}
              <div className="w-20 h-20 bg-amber-400 text-white rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-white shadow-lg animate-pulse">
                <Trophy size={36} />
              </div>

              <span className="text-xs uppercase font-mono font-black text-amber-600 tracking-widest block">
                Certificate of Achievement
              </span>
              <h1 className="text-xl sm:text-2xl font-black text-[#5D3025] mt-1 tracking-tight select-text">
                身体认知小达人 / Body Master
              </h1>

              <div className="w-full h-px bg-dashed border-t border-amber-200 my-6" />

              <p className="text-xs sm:text-sm text-slate-400">
                This certifies that our super smart little explorer,
              </p>

              {/* Little name input area */}
              <div className="my-5 max-w-[320px] mx-auto">
                <input
                  id="certificate-name-input"
                  type="text"
                  placeholder="Type Baby's Name / 输入宝宝名字"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  className="w-full text-center py-2 px-4 bg-white border-2 border-amber-200 rounded-xl focus:outline-none focus:border-amber-400 font-extrabold text-slate-700 text-lg shadow-inner"
                />
              </div>

              <p className="text-sm font-semibold text-slate-600 max-w-[420px] mx-auto leading-relaxed select-text mt-3">
                {userName ? <span className="text-amber-600 font-black underline decoration-amber-400 underline-offset-4">{userName}</span> : '_______'} successfully completed all body parts explorations, proved superb sensory cognition, and did an outstanding job!
              </p>

              <div className="w-full h-px bg-dashed border-t border-amber-100 my-6" />

              <div className="flex justify-between items-center text-[10px] font-bold font-mono text-slate-400 px-2">
                <span>DATE: {new Date().toLocaleDateString()}</span>
                <span className="text-amber-500 uppercase flex items-center gap-0.5"><Ribbon size={12} /> Google AI Studio</span>
              </div>
            </div>

            {/* Action buttons */}
            <div className="mt-8 flex gap-3 w-full max-w-[500px]">
              <button
                id="retry-quiz-btn"
                onClick={startQuiz}
                className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl font-bold flex items-center justify-center gap-2 border border-slate-300 shadow-sm"
              >
                <RotateCcw size={16} />
                <span>Play Again / 再玩一次</span>
              </button>
              <button
                id="cert-done-btn"
                onClick={() => {
                  soundSynth.playPop();
                  onBackToGrid();
                }}
                className="flex-1 py-3 bg-teal-500 hover:bg-teal-600 text-white rounded-2xl font-black shadow-lg shadow-teal-500/15 flex items-center justify-center gap-2"
              >
                <span>Finished / 领证回家</span>
              </button>
            </div>
          </motion.div>
        )}

      </AnimatePresence>

    </div>
  );
};
