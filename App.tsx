import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { ImageUploader } from './components/ImageUploader';
import { Button } from './components/Button';
import { AspectRatioSelector } from './components/AspectRatioSelector';
import { generateFlatLay, editFlatLay } from './services/geminiService';
import { AppState, AspectRatio } from './types';
import { ArrowRight, Download, Sparkles, AlertCircle, RefreshCw, Wand2, Sliders, Layout, Zap, Layers, Aperture } from 'lucide-react';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>("1:1");
  const [editPrompt, setEditPrompt] = useState<string>("");
  const [isEditMode, setIsEditMode] = useState<boolean>(false);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);

  // Initialize theme
  useEffect(() => {
    document.body.className = isDarkMode ? 'dark-mode' : 'light-mode';
  }, [isDarkMode]);

  const handleImageSelect = (file: File, base64: string) => {
    setSourceImage(base64);
    setGeneratedImage(null);
    setAppState(AppState.IDLE);
    setErrorMessage(null);
    setIsEditMode(false);
  };

  const handleClear = () => {
    setSourceImage(null);
    setGeneratedImage(null);
    setAppState(AppState.IDLE);
    setErrorMessage(null);
    setIsEditMode(false);
    setEditPrompt("");
  };

  const processImage = async (isEdit: boolean = false) => {
    const currentSource = isEdit ? generatedImage : sourceImage;
    if (!currentSource) return;

    setAppState(AppState.PROCESSING);
    setErrorMessage(null);

    try {
      const [header, base64Data] = currentSource.split(',');
      const mimeType = header.match(/:(.*?);/)?.[1] || 'image/png';

      let resultUrl;
      if (isEdit) {
        resultUrl = await editFlatLay(base64Data, mimeType, editPrompt, aspectRatio);
      } else {
        resultUrl = await generateFlatLay(base64Data, mimeType, aspectRatio);
      }
      
      setGeneratedImage(resultUrl);
      setAppState(AppState.SUCCESS);
      if (isEdit) {
          setIsEditMode(false);
          setEditPrompt("");
      }
    } catch (error) {
      console.error(error);
      setAppState(AppState.ERROR);
      setErrorMessage("处理请求失败，请稍后重试。");
    }
  };

  const handleGenerate = () => processImage(false);
  const handleEditConfirm = () => processImage(true);

  const handleDownload = () => {
    if (generatedImage) {
      const link = document.createElement('a');
      link.href = generatedImage;
      link.download = `petrichor-asset-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const textClass = isDarkMode ? "text-slate-300" : "text-slate-600";
  const headingClass = isDarkMode ? "text-white" : "text-slate-900";

  return (
    <div className={`min-h-screen flex flex-col ${textClass} font-sans selection:bg-purple-500/30`}>
      <Header isDarkMode={isDarkMode} toggleTheme={() => setIsDarkMode(!isDarkMode)} />

      <main className="flex-1 w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-28 relative z-10">
        
        {/* Intro Section - Artistic English Typography */}
        <div className="mb-16 text-center animate-fade-in-up">
          <h2 className={`text-6xl md:text-7xl font-serif italic ${headingClass} mb-4 tracking-tighter leading-tight`}>
            Digital <span className="not-italic font-light opacity-80">Atelier</span>
          </h2>
          <div className="flex items-center justify-center gap-4">
             <div className={`h-px w-12 ${isDarkMode ? 'bg-white/20' : 'bg-slate-300'}`}></div>
             <p className={`text-sm md:text-base uppercase tracking-[0.25em] ${isDarkMode ? 'text-white/60' : 'text-slate-500'}`}>
              数字造物空间
             </p>
             <div className={`h-px w-12 ${isDarkMode ? 'bg-white/20' : 'bg-slate-300'}`}></div>
          </div>
        </div>

        {/* Error Banner */}
        {appState === AppState.ERROR && (
          <div className="mb-8 p-4 bg-red-500/5 border border-red-500/20 rounded-lg flex items-center gap-3 text-red-400 max-w-xl mx-auto backdrop-blur-md justify-center">
            <AlertCircle size={16} />
            <p className="text-xs font-mono">{errorMessage}</p>
          </div>
        )}

        {/* Workspace Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          
          {/* LEFT COLUMN: Controls */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            
            {/* 1. Input Panel */}
            <div className="glass-panel p-1 rounded-2xl flex flex-col gap-4">
              <div className="p-5 flex flex-col h-full">
                <div className="flex items-center justify-between mb-4 opacity-50">
                  <span className="text-[10px] font-mono uppercase tracking-widest">01 / Input</span>
                </div>
                <div className="flex-1 min-h-[320px]">
                  <ImageUploader 
                    onImageSelect={handleImageSelect}
                    selectedImage={sourceImage}
                    onClear={handleClear}
                    disabled={appState === AppState.PROCESSING}
                    isDarkMode={isDarkMode}
                  />
                </div>
              </div>
            </div>

            {/* 2. Settings Panel */}
            <div className="glass-panel p-6 rounded-2xl flex flex-col gap-6">
               <div className="flex items-center justify-between opacity-50">
                  <span className="text-[10px] font-mono uppercase tracking-widest">02 / Configure</span>
              </div>
              
              <AspectRatioSelector 
                value={aspectRatio} 
                onChange={setAspectRatio}
                disabled={appState === AppState.PROCESSING}
                isDarkMode={isDarkMode}
              />
              
              <div className={`pt-4 border-t ${isDarkMode ? 'border-white/5' : 'border-slate-200'}`}>
                 {!generatedImage ? (
                    <Button 
                      onClick={handleGenerate}
                      disabled={!sourceImage || appState === AppState.PROCESSING}
                      isLoading={appState === AppState.PROCESSING}
                      className="w-full font-serif italic"
                    >
                      <span className="not-italic mr-2 font-sans text-xs uppercase tracking-widest">Start Render</span> 
                      开始渲染
                    </Button>
                 ) : (
                    <div className="flex items-center justify-center gap-2 py-3 px-4 bg-green-500/5 border border-green-500/20 rounded-xl text-green-500 text-xs font-medium tracking-wide">
                      <Zap size={14} /> Render Complete
                    </div>
                 )}
              </div>
            </div>

            {/* 3. Refinement (Conditional) */}
            {generatedImage && (
               <div className="glass-panel p-6 rounded-2xl animate-fade-in border-t border-t-purple-500/30">
                 <div className="flex items-center gap-2 mb-4 opacity-70">
                  <Sparkles size={14} />
                  <span className="text-[10px] font-mono uppercase tracking-widest">03 / Refine</span>
                </div>
                
                {!isEditMode ? (
                  <Button 
                    variant={isDarkMode ? "secondary" : "glass"} 
                    className={`w-full justify-between group ${!isDarkMode ? 'bg-slate-100 hover:bg-slate-200 text-slate-700' : ''}`}
                    onClick={() => setIsEditMode(true)}
                  >
                    <span>精修调整</span>
                    <Sliders size={14} className="opacity-50 group-hover:opacity-100 transition-opacity"/>
                  </Button>
                ) : (
                  <div className="space-y-3">
                    <textarea 
                      className={`w-full p-3 text-sm rounded-lg outline-none resize-none transition-all border font-light ${
                        isDarkMode 
                          ? 'bg-black/40 border-white/10 text-white placeholder-white/20 focus:border-purple-500/50' 
                          : 'bg-white border-slate-200 text-slate-900 placeholder-slate-400 focus:border-purple-500'
                      }`}
                      rows={3}
                      placeholder="输入指令 (如: '更亮一点', '调整纹理')..."
                      value={editPrompt}
                      onChange={(e) => setEditPrompt(e.target.value)}
                    />
                    <div className="flex gap-2">
                       <Button 
                        variant="secondary" 
                        className={`flex-1 text-xs h-9 ${!isDarkMode ? 'bg-slate-200 text-slate-600 hover:bg-slate-300' : ''}`}
                        onClick={() => setIsEditMode(false)}
                      >
                        Cancel
                      </Button>
                      <Button 
                        className="flex-1 bg-white text-black hover:bg-slate-200 text-xs h-9 border-0"
                        onClick={handleEditConfirm}
                        isLoading={appState === AppState.PROCESSING}
                        disabled={!editPrompt.trim()}
                      >
                        Apply <Wand2 size={12} className="ml-1"/>
                      </Button>
                    </div>
                  </div>
                )}
               </div>
            )}
          </div>

          {/* RIGHT COLUMN: Output Canvas */}
          <div className="lg:col-span-8 flex flex-col h-full">
             <div className={`glass-panel rounded-2xl flex flex-col h-full min-h-[600px] relative transition-colors duration-500 overflow-hidden`}>
                
                {/* Canvas Header */}
                <div className={`flex items-center justify-between p-4 border-b ${isDarkMode ? 'border-white/5 bg-white/5' : 'border-slate-100 bg-white/40'} backdrop-blur-md`}>
                  <div className="flex items-center gap-4">
                    <div className="flex gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-full border border-white/10 bg-white/5"></div>
                      <div className="w-2.5 h-2.5 rounded-full border border-white/10 bg-white/5"></div>
                    </div>
                    <span className="text-[10px] font-mono uppercase tracking-widest opacity-40">Canvas View</span>
                  </div>
                  
                  {generatedImage && (
                    <div className="flex items-center gap-2">
                       <button
                        onClick={handleGenerate}
                        disabled={appState === AppState.PROCESSING}
                        title="Regenerate"
                        className={`p-2 rounded-lg transition-colors ${isDarkMode ? 'text-white/40 hover:text-white hover:bg-white/10' : 'text-slate-400 hover:text-slate-900 hover:bg-slate-100'}`}
                       >
                         <RefreshCw size={16} className={appState === AppState.PROCESSING ? 'animate-spin' : ''} />
                       </button>
                      <button 
                        onClick={handleDownload}
                        className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-widest transition-colors ${
                          isDarkMode 
                            ? 'bg-white text-black hover:bg-slate-200' 
                            : 'bg-black text-white hover:bg-slate-800'
                        }`}
                      >
                        <Download size={12} /> Save Asset
                      </button>
                    </div>
                  )}
                </div>

                {/* Canvas Body */}
                <div className="flex-1 relative flex items-center justify-center p-8 overflow-hidden group">
                  
                  {/* Subtle Grid */}
                  <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
                       style={{ 
                         backgroundImage: `linear-gradient(${isDarkMode ? '#fff' : '#000'} 1px, transparent 1px), linear-gradient(90deg, ${isDarkMode ? '#fff' : '#000'} 1px, transparent 1px)`, 
                         backgroundSize: '40px 40px' 
                       }}>
                  </div>

                  {/* Empty State */}
                  {appState === AppState.IDLE && !generatedImage && (
                    <div className="text-center p-8 max-w-md relative z-10 opacity-60">
                      <div className={`w-20 h-20 rounded-full border mx-auto mb-6 flex items-center justify-center backdrop-blur-sm ${isDarkMode ? 'bg-white/5 border-white/5' : 'bg-white/50 border-white/20'}`}>
                         <Aperture size={32} strokeWidth={1} className={isDarkMode ? "text-white/40" : "text-slate-400"} />
                      </div>
                      <h4 className={`font-serif text-xl mb-2 ${headingClass}`}>Waiting for Input</h4>
                      <p className="text-xs tracking-wide leading-relaxed opacity-70">
                        等待原始素材输入...<br/>
                        AI 将自动执行光影解构与重组
                      </p>
                    </div>
                  )}

                  {/* Loading Overlay - Optimized for "Speed" perception */}
                  {appState === AppState.PROCESSING && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 backdrop-blur-sm z-20">
                      <div className="relative">
                         <div className="w-16 h-16 border border-white/20 rounded-full animate-[spin_3s_linear_infinite]"></div>
                         <div className="absolute inset-0 w-16 h-16 border-t border-white rounded-full animate-[spin_1s_cubic-bezier(0.5,0,0.5,1)_infinite]"></div>
                      </div>
                      <div className="mt-8 text-center space-y-1">
                        <p className="text-white font-serif italic text-xl tracking-wider">Rendering</p>
                        <p className="text-white/40 text-[10px] font-mono uppercase tracking-[0.3em] animate-pulse">Processing Assets</p>
                      </div>
                    </div>
                  )}

                  {/* Result Image */}
                  {generatedImage && (
                    <div className="relative z-10 transition-transform duration-500 hover:scale-[1.01]">
                      <img 
                        src={generatedImage} 
                        alt="Generated Result" 
                        className="relative max-w-full max-h-[70vh] object-contain shadow-2xl rounded-sm bg-white" 
                      />
                    </div>
                  )}
                </div>
            </div>
          </div>
        </div>

        {/* Footer Indicators - Minimalist Style */}
        <div className={`mt-12 pt-6 grid grid-cols-3 gap-8 border-t ${isDarkMode ? 'border-white/5' : 'border-slate-200'} opacity-60`}>
          {[
            { icon: Layout, title: "Split Canvas", desc: "严格分区" },
            { icon: Layers, title: "Unfolded Geometry", desc: "无折叠逻辑" },
            { icon: Zap, title: "Texture Clone", desc: "材质克隆" }
          ].map((item, i) => (
            <div key={i} className="flex flex-col items-center text-center gap-2">
               <item.icon size={16} strokeWidth={1.5} />
               <div>
                 <h4 className="text-[10px] uppercase tracking-widest font-bold">{item.title}</h4>
                 <p className="text-[10px] opacity-70 mt-0.5">{item.desc}</p>
               </div>
            </div>
          ))}
        </div>

      </main>
    </div>
  );
};

export default App;