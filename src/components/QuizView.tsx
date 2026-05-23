import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BookPage } from '../types';
import { BodyPartVisual } from './BodyPartVisual';
import { soundSynth } from '../utils/SoundManager';
import { speechSynth } from '../utils/SpeechManager';
import { bodyBookGridImg, getBgPosition } from '../utils/gridUtils';
import { RefreshCw, CheckCircle, XCircle, Award, Volume2, Star, HelpCircle } from 'lucide-react';
import { isCustomModeEnabled, getCustomPhoto } from '../utils/customPhotoManager';

interface QuizViewProps {
  pages: BookPage[];
  gridStyle?: 'cartoon' | 'photo';
}

interface Question {
  id: string;
  textEn: string;
  textZh: string;
  correctPageId: string;
  options: string[]; // array of pageIds
}

export const QuizView: React.FC<QuizViewProps> = ({ pages, gridStyle = 'photo' }) => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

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

  // Generate a list of randomized visual questions
  useEffect(() => {
    generateQuestions();
  }, [pages]);

  const generateQuestions = () => {
    // We can select 5 distinct target pages for the quiz (excluding cover '01' and song '10')
    const candidates = pages.filter(p => p.id !== 'cover' && p.id !== 'song');
    const shuffled = [...candidates].sort(() => Math.random() - 0.5);
    
    // Select the first 5 for the quiz
    const quizCandidates = shuffled.slice(0, 5);

    const generated: Question[] = quizCandidates.map((page) => {
      // Pick 2 other random options for distractor choices
      const distractors = pages
        .filter(p => p.id !== 'cover' && p.id !== page.id)
        .sort(() => Math.random() - 0.5)
        .slice(0, 2)
        .map(p => p.id);

      // Slices and mixes options
      const options = [page.id, ...distractors].sort(() => Math.random() - 0.5);

      let textEn = "";
      let textZh = "";

      // Customize funny questions for child cognition
      switch (page.id) {
        case 'eyes':
          textEn = "Which part of your body twinkles like stars and blinks to see your mommy's face?";
          textZh = "你身体里的哪一个部位像星星一样闪烁眨眼，能看到妈妈温柔的脸庞呢？";
          break;
        case 'ears':
          textEn = "Which part listens to sweet melodies, birds chirping, and gentle evening lullabies?";
          textZh = "哪一个小耳朵在认真倾听清晨欢悦的歌谣、鸟鸣和温柔的摇篮曲呢？";
          break;
        case 'nose':
          textEn = "Which part of your face goes sniff-sniff-sniff to smell sweet flowers and chocolate cakes?";
          textZh = "脸上的哪一个部位会吸一吸、闻一闻香香的花朵和美味的巧克力蛋糕呢？";
          break;
        case 'mouth':
          textEn = "Which sweet part opens wide to eat crunchy carrots, talk, laugh, and sing happy tunes?";
          textZh = "哪一个红润红润的部分张得大大的，用来吃胡萝卜、说悄悄话和唱歌呀？";
          break;
        case 'hands':
          textEn = "Which parts love to wave hello, play clapping games, and give the warmest high-fives?";
          textZh = "我们用哪一个部分来跟朋友挥手打招呼、拍出快乐的响声，以及开心击掌呢？";
          break;
        case 'tummy':
          textEn = "Which soft, round zone goes rumble-rumble and laughs out loud when you tickle it?";
          textZh = "肚子上的哪一个部分软呼软呼的还会咕噜咕噜叫，最怕别人给你挠痒痒了？";
          break;
        case 'legs':
          textEn = "Which strong parts help you slide down, bounce high, and stomp on crunchy leaves?";
          textZh = "用身体里的哪一个部位可以大步跑一跑、跳得高高的，还能踩踏沙沙的落叶？";
          break;
        case 'feet':
          textEn = "Which cute parts tap-tap-tap on the floor and love to splash water in the bath?";
          textZh = "是哪一双可爱的小脚丫会在地板上踏着步子，还喜欢在水里翻起小水花？";
          break;
        default:
          textEn = `Can you find where the ${page.titleEn} are located?`;
          textZh = `你能找到什么是“${page.titleZh}”吗？`;
      }

      return {
        id: page.id,
        textEn,
        textZh,
        correctPageId: page.id,
        options,
      };
    });

    setQuestions(generated);
    setCurrentIndex(0);
    setScore(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setIsCompleted(false);

    // Read the first question aloud
    if (generated.length > 0) {
      setTimeout(() => {
        speakQuestion(generated[0]);
      }, 500);
    }
  };

  const speakQuestion = (q: Question) => {
    speechSynth.speak(q.textEn, 'en', {
      rate: 0.9,
      onEnd: () => {
        setTimeout(() => {
          speechSynth.speak(q.textZh, 'zh', { rate: 1.0 });
        }, 150);
      }
    });
  };

  const handleSelectOption = (optionId: string) => {
    if (isAnswered) return;
    
    setSelectedOption(optionId);
    setIsAnswered(true);

    const question = questions[currentIndex];
    const isCorrect = optionId === question.correctPageId;

    if (isCorrect) {
      soundSynth.playCorrect();
      setScore(prev => prev + 1);
      
      // Congratulatory voice
      const congratsEn = ["Yippee! That's correct!", "Wonderful! You got it!", "Excellent job! Perfect!"];
      const congratsZh = ["真棒！你答对啦！", "厉害呀，完全正确！", "太棒了，你太聪明了！"];
      const rIdx = Math.floor(Math.random() * congratsEn.length);
      
      speechSynth.speak(congratsEn[rIdx], 'en', {
        rate: 0.95,
        onEnd: () => {
          setTimeout(() => {
            speechSynth.speak(congratsZh[rIdx], 'zh');
          }, 150);
        }
      });
    } else {
      soundSynth.playIncorrect();
      
      const encourageEn = "Let's learn together! That section is close, try again next time!";
      const encourageZh = "没关系，继续加油！我们一起来认知学习吧！";
      
      speechSynth.speak(encourageEn, 'en', {
        rate: 0.95,
        onEnd: () => {
          setTimeout(() => {
            speechSynth.speak(encourageZh, 'zh');
          }, 150);
        }
      });
    }
  };

  const handleNextQuestion = () => {
    soundSynth.playPop();
    const nextIdx = currentIndex + 1;
    if (nextIdx < questions.length) {
      setCurrentIndex(nextIdx);
      setSelectedOption(null);
      setIsAnswered(false);
      // Auto say next question
      setTimeout(() => {
        speakQuestion(questions[nextIdx]);
      }, 300);
    } else {
      setIsCompleted(true);
      soundSynth.playSuccessJingle();
      // Grand finale reward speech
      speechSynth.speak(`Superb cognition score! You scored ${score} out of 5!`, 'en', {
        onEnd: () => {
          setTimeout(() => {
            speechSynth.speak(`太棒啦！你在身体认知挑战里获得了 ${score} 分！`, 'zh');
          }, 200);
        }
      });
    }
  };

  if (questions.length === 0) {
    return (
      <div className="text-center p-12">
        <RefreshCw className="animate-spin text-amber-500 mx-auto" size={36} />
        <p className="font-mono text-slate-400 mt-4">Creating cognitive questions... / 正在准备身体小问答...</p>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];

  if (isCompleted) {
    return (
      <div id="quiz-completion-panel" className="max-w-[560px] mx-auto bg-white rounded-3xl p-8 border-4 border-[#FDFBF7] shadow-2xl text-center select-none flex flex-col items-center gap-6">
        <div className="relative">
          {/* Pulsing visual stars halo */}
          <div className="absolute inset-0 bg-yellow-400/15 rounded-full filter blur-xl animate-pulse" />
          <div className="relative bg-amber-100 text-amber-600 p-6 rounded-full inline-block">
            <Award size={64} className="stroke-[2.5]" />
          </div>
        </div>

        <div className="space-y-4">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight font-sans text-slate-800">
            Cognitive Champion!
          </h1>
          <h2 className="text-xl sm:text-2xl font-black text-amber-500 font-sans leading-none">
            我的第一本身体认知大师
          </h2>
          <p className="text-sm text-slate-500 px-6 leading-relaxed font-medium">
            Excellent! You have successfully learned all the human body parts! Let's keep exploring and exercising to stay sweet and strong!
            <br />
            <span className="text-xs font-semibold text-slate-400 mt-1 block">你非常出色地完成了所有关于大自然小身体的认知问题！</span>
          </p>
        </div>

        {/* Score indicator stars */}
        <div className="flex justify-center gap-1.5 py-1">
          {Array.from({ length: 5 }).map((_, i) => (
            <motion.span
              key={i}
              initial={{ scale: 0 }}
              animate={{ scale: i < score ? 1 : 0.85 }}
              transition={{ delay: i * 0.1, type: "spring" }}
            >
              <Star 
                size={34} 
                className={i < score ? "fill-amber-400 stroke-amber-500" : "text-slate-200 fill-slate-100"} 
              />
            </motion.span>
          ))}
        </div>

        {/* Final grading results box */}
        <div className="bg-slate-50 border border-slate-100/80 rounded-2xl p-4 w-full flex justify-between items-center px-6">
          <div className="text-left font-mono">
            <span className="text-[10px] text-slate-400 font-bold block leading-none">TOTAL CORRECT</span>
            <span className="text-lg font-black text-slate-700">挑战得分</span>
          </div>
          <div className="text-3xl font-black font-mono text-indigo-600">
            {score} <span className="text-slate-300">/</span> 5
          </div>
        </div>

        <button
          id="btn-restart-quiz"
          onClick={generateQuestions}
          className="w-full bg-slate-900 border border-slate-900 hover:bg-slate-800 text-white font-mono font-bold text-sm py-4 rounded-2xl shadow-md cursor-pointer hover:scale-101 transition-transform"
        >
          PLAY AGAIN / 重新挑战小游戏
        </button>
      </div>
    );
  }

  return (
    <div id={`quiz-step-panel-${currentIndex}`} className="w-full max-w-[680px] mx-auto flex flex-col gap-6 select-none">
      
      {/* Quiz Progress Header */}
      <div className="flex justify-between items-center text-xs font-mono font-bold text-slate-400 bg-white/70 backdrop-blur-md px-4 py-3 rounded-2xl border border-slate-100 shadow-xs">
        <span className="flex items-center gap-1">
          <Star size={13} className="text-yellow-500 fill-yellow-400 animate-spin" style={{ animationDuration: '6s' }} /> 
          COGNITION CHALLENGE / 认知大挑战
        </span>
        <div className="flex items-center gap-2">
          <span>QUESTION</span>
          <span className="bg-slate-900 text-white font-black px-2 py-0.5 rounded-sm my-0.5">
            {currentIndex + 1} / 5
          </span>
        </div>
      </div>

      {/* Main interactive challenge board */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-md relative overflow-hidden flex flex-col gap-6">
        
        {/* Helper sound box */}
        <div className="flex justify-between items-start gap-4">
          <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 sm:p-5 flex-1 relative">
            <div className="absolute -top-2.5 left-4 bg-amber-400 text-white font-mono text-[9px] font-black px-2 py-0.5 rounded-full select-none flex items-center gap-1 shadow-xs">
              <HelpCircle size={10} />
              <span>COGNITIVE QUEST / 听音寻找小目标</span>
            </div>
            
            <div className="space-y-2 mt-1">
              <p className="text-sm sm:text-base leading-relaxed text-slate-800 font-extrabold select-all">
                {currentQuestion.textEn}
              </p>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-500 border-t border-amber-200/50 pt-2 font-semibold">
                {currentQuestion.textZh}
              </p>
            </div>
          </div>

          <button
            id={`replay-voice-quest-${currentQuestion.id}`}
            title="Read question out loud / 读题"
            onClick={() => speakQuestion(currentQuestion)}
            className="bg-amber-100 text-amber-800 hover:bg-amber-200 p-3 sm:p-3.5 rounded-2xl transition-colors shadow-sm cursor-pointer"
          >
            <Volume2 size={20} />
          </button>
        </div>

        {/* 3 columns Options Layout (BodyPartVisual Cards selection!) */}
        <div className="grid grid-cols-3 gap-3 md:gap-4 mt-2">
          {currentQuestion.options.map((optionId) => {
            const opPage = pages.find(p => p.id === optionId);
            if (!opPage) return null;

            const isThisSelected = selectedOption === optionId;
            const isCorrectAnswer = optionId === currentQuestion.correctPageId;

            let cardBorderClass = "border-2 border-slate-150 hover:border-slate-300";
            let overlay = null;

            if (isAnswered) {
              if (isCorrectAnswer) {
                cardBorderClass = "border-4 border-emerald-500 bg-emerald-50/20";
                overlay = (
                  <div className="absolute inset-0 bg-emerald-500/10 rounded-[22px] flex items-center justify-center">
                    <CheckCircle className="text-emerald-500 fill-white" size={32} />
                  </div>
                );
              } else if (isThisSelected) {
                cardBorderClass = "border-4 border-red-400 bg-red-50/10";
                overlay = (
                  <div className="absolute inset-0 bg-red-400/10 rounded-[22px] flex items-center justify-center">
                    <XCircle className="text-red-400 fill-white" size={32} />
                  </div>
                );
              } else {
                cardBorderClass = "border border-slate-100 opacity-40";
              }
            }

            return (
              <motion.button
                key={optionId}
                id={`quiz-option-${optionId}`}
                disabled={isAnswered}
                onClick={() => handleSelectOption(optionId)}
                className={`relative bg-slate-50 rounded-3xl p-3 flex flex-col justify-between items-center aspect-square md:aspect-4/5 shadow-xs cursor-pointer select-none transition-all ${cardBorderClass}`}
                whileHover={!isAnswered ? { scale: 1.04, y: -2 } : {}}
                whileTap={!isAnswered ? { scale: 0.96 } : {}}
              >
                {/* Visual */}
                <div className="w-11/12 h-2/3 flex items-center justify-center p-1 overflow-hidden">
                  {gridStyle === 'photo' ? (
                    <div
                      className="w-20 h-20 rounded-2xl shadow-xs border border-slate-150 bg-no-repeat overflow-hidden bg-[#FAF7F0] bg-center"
                      style={
                        customMode && customPhotos[optionId] ? {
                          backgroundImage: `url(${customPhotos[optionId]})`,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center'
                        } : customMode && custom3x3 ? {
                          backgroundImage: `url(${custom3x3})`,
                          backgroundSize: '300% 300%',
                          backgroundPosition: getBgPosition(optionId)
                        } : {
                          backgroundImage: `url(${bodyBookGridImg})`,
                          backgroundSize: '300% 300%',
                          backgroundPosition: getBgPosition(optionId)
                        }
                      }
                    />
                  ) : (
                    <BodyPartVisual id={optionId} interactive={false} accentColor={opPage.accentColor} />
                  )}
                </div>

                {/* Optional labels only revealed after answering or helpful guidance */}
                <div className="text-center w-full min-h-8 flex flex-col justify-center border-t border-slate-100/80 pt-1.5 mt-1 select-all">
                  <span className="text-[10px] sm:text-xs font-sans font-black text-slate-700 leading-tight">
                    {opPage.titleEn}
                  </span>
                  <span className="text-[9px] sm:text-[10px] font-medium text-slate-400 leading-none truncate mt-0.5">
                    {opPage.titleZh}
                  </span>
                </div>

                {overlay}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Slide Navigation Foot Controller (Reveals after solving) */}
      <AnimatePresence>
        {isAnswered && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 15 }}
            className="flex flex-col items-center gap-3 w-full"
          >
            {/* Visual feedback notice block */}
            <div className="w-full text-center py-2.5 px-4 rounded-xl text-xs font-mono font-bold select-none bg-slate-100 text-slate-500">
              {selectedOption === currentQuestion.correctPageId ? (
                <span className="text-emerald-600">🎉 AWESOME CONGRATS! Tap button below to continue!</span>
              ) : (
                <span className="text-rose-500">💡 LEARN THE LESSONS! Press Continue to move on!</span>
              )}
            </div>

            <button
              id="btn-quiz-next"
              onClick={handleNextQuestion}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-mono font-extrabold text-sm py-4 rounded-2xl shadow-md cursor-pointer flex items-center justify-center gap-1"
            >
              <span>{currentIndex === 4 ? "SHOW SCORE / 查看挑战得分" : "CONTINUE / 下一题"}</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
