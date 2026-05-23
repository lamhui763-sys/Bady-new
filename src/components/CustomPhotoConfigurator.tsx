import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  getCustomPhoto, 
  setCustomPhoto, 
  removeCustomPhoto, 
  isCustomModeEnabled, 
  setCustomModeEnabled, 
  clearAllCustomPhotos,
  compressAndResizeImage 
} from '../utils/customPhotoManager';
import { soundSynth } from '../utils/SoundManager';
import { Camera, Image as ImageIcon, Trash2, Check, RefreshCw, Sparkles, X, Info } from 'lucide-react';
import { bookPages } from '../data';

interface CustomPhotoConfiguratorProps {
  onClose: () => void;
}

export const CustomPhotoConfigurator: React.FC<CustomPhotoConfiguratorProps> = ({ onClose }) => {
  const [enabled, setEnabled] = useState(false);
  
  // Custom photo base64 strings
  const [photos, setPhotos] = useState<Record<string, string | null>>({});
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  
  // Feedback message
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    setEnabled(isCustomModeEnabled());
    loadAllPhotos();

    // Listen to changes to keep tab synced if changes elsewhere
    const handleSync = () => {
      setEnabled(isCustomModeEnabled());
      loadAllPhotos();
    };
    window.addEventListener('baby-custom-photos-changed', handleSync);
    return () => window.removeEventListener('baby-custom-photos-changed', handleSync);
  }, []);

  const loadAllPhotos = () => {
    const loaded: Record<string, string | null> = {
      grid3x3: getCustomPhoto('grid3x3'),
      cover: getCustomPhoto('cover'),
      eyes: getCustomPhoto('eyes'),
      ears: getCustomPhoto('ears'),
      nose: getCustomPhoto('nose'),
      mouth: getCustomPhoto('mouth'),
      hands: getCustomPhoto('hands'),
      tummy: getCustomPhoto('tummy'),
      legs: getCustomPhoto('legs'),
      feet: getCustomPhoto('feet')
    };
    setPhotos(loaded);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleToggleMode = () => {
    const nextState = !enabled;
    setEnabled(nextState);
    setCustomModeEnabled(nextState);
    soundSynth.playWarm();
    
    if (nextState) {
      showToast("📸 专属宝宝相册模式已开启！");
    } else {
      showToast("🌿 已切回系统默认认知照片。");
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>, id: string) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingId(id);
      soundSynth.playPop();

      // Compress user photo to run smoothly & stay within local storage limit
      const maxDimension = id === 'grid3x3' ? 600 : 400; // 3x3 can represent slightly higher fidelity
      const base64 = await compressAndResizeImage(file, maxDimension);
      
      setCustomPhoto(id, base64);
      // Automatically turn on custom theme mode if they uploaded something!
      if (!enabled) {
        setEnabled(true);
        setCustomModeEnabled(true);
      }
      
      soundSynth.playCorrect();
      showToast("✨ 照片上传并保存成功！");
    } catch (err) {
      console.error(err);
      soundSynth.playIncorrect();
      showToast("❌ 照片压缩失败，请重试。");
    } finally {
      setUploadingId(null);
    }
  };

  const handleDeletePhoto = (id: string) => {
    soundSynth.playPop();
    if (confirm("确定要删除这张自定义照片，恢复成系统默认的吗？")) {
      removeCustomPhoto(id);
      showToast("🗑️ 已恢复该部位的预设照片。");
    }
  };

  const handleResetAll = () => {
    soundSynth.playBounce();
    if (confirm("🚨 确定要清空所有上传照片，完全恢复默认状态吗？这无法撤销。")) {
      clearAllCustomPhotos();
      setEnabled(false);
      setCustomModeEnabled(false);
      showToast("🔄 所有专属照片已清空。");
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 backdrop-blur-md p-4 overflow-y-auto"
    >
      <motion.div 
        initial={{ scale: 0.95, y: 15 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 15 }}
        className="bg-[#FCFAF7] rounded-[32px] border border-orange-100 shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden relative"
      >
        {/* Toast Toast Overlay Notification */}
        <AnimatePresence>
          {toastMessage && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute top-4 left-1/2 -translate-x-1/2 z-55 bg-amber-500 text-white font-black text-xs px-4 py-2.5 rounded-full shadow-lg flex items-center gap-1.5"
            >
              <Sparkles size={14} className="animate-pulse" />
              <span>{toastMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Header Block */}
        <div className="bg-amber-50/50 border-b border-orange-100/60 p-5 sm:p-6 flex items-start justify-between gap-4">
          <div className="flex gap-3">
            <div className="bg-amber-100 text-amber-700 p-2.5 rounded-2xl flex items-center justify-center shadow-xs">
              <Camera size={24} className="stroke-[2.2]" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-stone-800 flex items-center gap-1.5">
                <span>寶寶專屬認知相冊</span>
                <span className="text-[10px] font-mono font-bold text-amber-500 bg-amber-100 px-1.5 py-0.5 rounded-full">CUSTOM ALBUM</span>
              </h1>
              <p className="text-slate-500 text-xs font-semibold mt-1">
                這裏不是您兒子？立刻上傳您兒子的照片，定製只屬於他的專属身體認知書！
              </p>
            </div>
          </div>
          <button 
            id="close-configurator-btn"
            onClick={onClose}
            className="text-stone-400 hover:text-stone-700 hover:bg-stone-250 p-2 rounded-full transition-all cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Main Form Fields scroll area */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-6">
          
          {/* Main Toggle Control */}
          <div className="bg-white rounded-2xl border border-[#F2ECE1] p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-xl transition-colors ${enabled ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
                <Check size={20} className={enabled ? 'scale-110' : ''} />
              </div>
              <div className="text-center sm:text-left">
                <span className="font-extrabold text-stone-800 block text-sm sm:text-base">
                  開啟專屬寶寶照片模式 {enabled ? '【已啟用 ON】' : '【未啟用 OFF】'}
                </span>
                <span className="text-slate-400 text-xs font-medium block mt-0.5">
                  開啟後，繪本、學習卡、3x3九宮格和猜部位小遊戲都將自動替換成您兒子的真實照片！
                </span>
              </div>
            </div>
            <button
              id="btn-toggle-custom-album-mode"
              onClick={handleToggleMode}
              className={`w-14 h-7 rounded-full p-1 transition-all cursor-pointer flex ${enabled ? 'bg-emerald-500 justify-end' : 'bg-slate-300 justify-start'}`}
            >
              <span className="w-5 h-5 rounded-full bg-white shadow-sm" />
            </button>
          </div>

          {/* Quick Informative Info */}
          <div className="bg-sky-50 border border-sky-100 text-sky-950 p-4 rounded-2xl text-xs space-y-2 font-medium flex gap-3">
            <Info size={18} className="text-sky-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">💡 貼心引導說明：</p>
              <p className="opacity-80 leading-relaxed">
                您可以隨時在下方上傳您兒子的各個身體部位照片（例如他的小眼睛、小耳朵、小胖腳）。您可以使用手機直接拍照上傳。
              </p>
              <p className="opacity-80 leading-relaxed">
                <b>方案一 (推薦)</b>：分別上傳 9 張局部的特寫照，給他量身定製最棒的認知書。
                <br />
                <b>方案二</b>：直接上傳一整張 3x3 兒子照片（如您已裁剪好的海報），一鍵替換整個實景格。
              </p>
            </div>
          </div>

          {/* Option A: Replace entire 3x3 layout */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <h2 className="text-sm font-black text-stone-700 flex items-center gap-1">
                <ImageIcon size={16} className="text-amber-500" />
                <span>方案二：替換一整張 3x3 九宮格大圖</span>
              </h2>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-12 bg-white rounded-2xl border border-stone-200/60 p-4 gap-4 items-center">
              <div className="sm:col-span-3 flex justify-center">
                <div className="w-24 h-24 rounded-xl border border-dashed border-stone-300 bg-stone-50 overflow-hidden relative flex items-center justify-center">
                  {photos.grid3x3 ? (
                    <img src={photos.grid3x3} alt="3x3 custom preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <span className="text-xs text-stone-400 font-bold select-none text-center p-2">九宮格背景</span>
                  )}
                  {uploadingId === 'grid3x3' && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <RefreshCw size={16} className="animate-spin text-white" />
                    </div>
                  )}
                </div>
              </div>

              <div className="sm:col-span-9 flex flex-col sm:flex-row gap-2 justify-start sm:items-center">
                <div className="flex-1">
                  <span className="text-xs font-bold text-stone-700 block">3x3 九宮格合照背景</span>
                  <span className="text-[11px] text-slate-400 block mt-0.5 leading-snug">
                    上傳一張帶有 3x3 排序的合成照片，替換探索主頁的相機版背景。
                  </span>
                </div>
                
                <div className="flex items-center gap-2">
                  <label className="bg-amber-500 hover:bg-amber-600 active:scale-95 text-white text-xs font-bold px-4 py-2 rounded-xl shadow-xs transition-all cursor-pointer flex items-center gap-1.5">
                    <Camera size={13} />
                    <span>上傳照片</span>
                    <input 
                      type="file" 
                      accept="image/*" 
                      className="hidden" 
                      onChange={(e) => handleFileChange(e, 'grid3x3')}
                      disabled={uploadingId !== null}
                    />
                  </label>
                  {photos.grid3x3 && (
                    <button
                      onClick={() => handleDeletePhoto('grid3x3')}
                      className="text-stone-400 hover:text-rose-500 p-2 rounded-lg hover:bg-rose-50 transition-all cursor-pointer"
                      title="恢复默认"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Option B: Individual items mapping */}
          <div className="space-y-3">
            <h2 className="text-sm font-black text-stone-700 flex items-center gap-1">
              <Sparkles size={16} className="text-yellow-500" />
              <span>方案一：分部位上傳（定制您兒子的 9 大身體部位）</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {bookPages.map((page) => {
                const specPhoto = photos[page.id];
                const isUploading = uploadingId === page.id;

                return (
                  <div 
                    key={page.id}
                    id={`setup-card-${page.id}`}
                    className="bg-white rounded-2xl border border-stone-200/50 p-3 flex items-center justify-between gap-3 shadow-xs hover:border-amber-200/60 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      {/* Photo Thumbnail */}
                      <div className="w-14 h-14 rounded-xl border border-stone-200 bg-amber-50/20 overflow-hidden relative flex items-center justify-center shrink-0">
                        {specPhoto ? (
                          <img src={specPhoto} alt={page.titleEn} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        ) : (
                          <span className="text-xl select-none">{page.emoji}</span>
                        )}
                        {isUploading && (
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                            <RefreshCw size={14} className="animate-spin text-white" />
                          </div>
                        )}
                      </div>

                      {/* Header label */}
                      <div className="min-w-0">
                        <span className="text-xs font-black text-stone-800 block truncate leading-tight">
                          {page.titleZh}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono font-bold block truncate mt-0.5">
                          {page.titleEn}
                        </span>
                      </div>
                    </div>

                    {/* Upl button */}
                    <div className="flex items-center gap-1">
                      <label className="p-2 bg-amber-50 hover:bg-amber-100 text-amber-800 rounded-xl transition-all cursor-pointer flex items-center justify-center" title="上传儿子照片">
                        <Camera size={14} />
                        <input 
                          type="file" 
                          accept="image/*" 
                          className="hidden" 
                          onChange={(e) => handleFileChange(e, page.id)}
                          disabled={uploadingId !== null}
                        />
                      </label>
                      
                      {specPhoto && (
                        <button
                          onClick={() => handleDeletePhoto(page.id)}
                          className="text-stone-300 hover:text-red-500 p-2 rounded-xl transition-all cursor-pointer"
                          title="删除并恢复默认"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* Footer controls layout */}
        <div className="bg-stone-50 border-t border-[#F2ECE1] p-5 sm:p-6 flex flex-col sm:flex-row justify-between items-center gap-3">
          <button
            id="reset-all-custom-photos"
            onClick={handleResetAll}
            className="text-slate-400 hover:text-rose-500 font-mono text-xs font-extrabold flex items-center gap-1.5 px-3 py-1.5 rounded-xl hover:bg-rose-50 transition-all cursor-pointer"
          >
            <Trash2 size={14} />
            <span>恢复系统默认照片</span>
          </button>

          <button
            id="configurator-save-close-btn"
            onClick={() => {
              soundSynth.playSuccessJingle();
              onClose();
            }}
            className="w-full sm:w-auto bg-stone-900 border border-stone-900 hover:bg-stone-800 text-white font-mono font-extrabold text-sm px-7 py-3 rounded-2xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5"
          >
            <Check size={16} />
            <span>儲存並返回 / CLOSE</span>
          </button>
        </div>

      </motion.div>
    </motion.div>
  );
};
