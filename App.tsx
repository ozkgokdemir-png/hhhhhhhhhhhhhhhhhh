
import React, { useState } from 'react';
import { UploadZone } from './components/UploadZone';
import { StoryCard } from './components/StoryCard';
import { generateStoryFromImage } from './services/geminiService';
import { GenerationStatus, StoryData } from './types';
import { Sparkles, BookOpen, X, PenTool, Globe, Ghost, Smile, Zap, Leaf, Volume2, Wind, MessageCircle } from 'lucide-react';

const LANGUAGES = [
  "English",
  "Türkçe",
  "Español",
  "Français",
  "Deutsch",
  "Italiano",
  "Português",
  "日本語",
  "한국어"
];

const TONES = [
  { id: 'Natural', label: 'Natural', icon: Leaf },
  { id: 'Horror', label: 'Horror', icon: Ghost },
  { id: 'Humorous', label: 'Humorous', icon: Smile },
  { id: 'Suspenseful', label: 'Suspenseful', icon: Zap },
];

const SFX_OPTIONS = [
  { id: 'THUNDER', label: 'Thunder', icon: Zap },
  { id: 'WIND', label: 'Wind', icon: Wind },
  { id: 'RUMBLE', label: 'Rumble', icon: Volume2 },
  { id: 'WHISPER', label: 'Whispers', icon: Ghost },
  { id: 'LAUGH', label: 'Laughs', icon: Smile },
  { id: 'TALK', label: 'Talking', icon: MessageCircle },
];

const App: React.FC = () => {
  const [status, setStatus] = useState<GenerationStatus>(GenerationStatus.IDLE);
  const [storyData, setStoryData] = useState<StoryData | null>(null);
  
  // New state for the drafting phase
  const [pendingImage, setPendingImage] = useState<{base64: string, mimeType: string} | null>(null);
  const [userContext, setUserContext] = useState<string>('');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('English');
  const [selectedTone, setSelectedTone] = useState<string>('Natural');
  
  // State maps SFX ID to Volume (0.0 to 1.0)
  const [selectedSfx, setSelectedSfx] = useState<Record<string, number>>({});

  const handleImageSelected = (base64: string, mimeType: string) => {
    setPendingImage({ base64, mimeType });
  };

  const toggleSfx = (id: string) => {
    setSelectedSfx(prev => {
      const next = { ...prev };
      if (next[id] !== undefined) {
        delete next[id];
      } else {
        next[id] = 0.8; // Default volume
      }
      return next;
    });
  };

  const setSfxVolume = (id: string, vol: number) => {
    setSelectedSfx(prev => ({ ...prev, [id]: vol }));
  };

  const handleGenerateClick = async () => {
    if (!pendingImage) return;

    setStatus(GenerationStatus.ANALYZING);
    
    try {
      const storyText = await generateStoryFromImage(
        pendingImage.base64, 
        pendingImage.mimeType,
        userContext,
        selectedLanguage,
        selectedTone,
        Object.keys(selectedSfx) // Pass just the names to Gemini
      );
      
      setStoryData({
        text: storyText,
        imageUrl: `data:${pendingImage.mimeType};base64,${pendingImage.base64}`
      });
      setStatus(GenerationStatus.COMPLETE);

    } catch (error) {
      console.error(error);
      setStatus(GenerationStatus.ERROR);
      alert("Something went wrong while asking the muse. Please try again.");
      setStatus(GenerationStatus.IDLE);
    }
  };

  const handleReset = () => {
    setStoryData(null);
    setPendingImage(null);
    setUserContext('');
    setSelectedTone('Natural');
    setSelectedSfx({});
    setStatus(GenerationStatus.IDLE);
  };

  const clearPendingImage = () => {
    setPendingImage(null);
    setUserContext('');
    setSelectedTone('Natural');
    setSelectedSfx({});
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-slate-800 font-sans selection:bg-indigo-100">
      
      {/* Header */}
      <header className="bg-white border-b border-slate-100 sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-indigo-900">
            <BookOpen className="w-6 h-6" />
            <h1 className="text-xl font-serif font-bold tracking-tight">Muse</h1>
          </div>
          <a 
            href="https://ai.google.dev" 
            target="_blank" 
            rel="noreferrer"
            className="text-xs font-medium text-slate-400 hover:text-indigo-600 transition-colors flex items-center gap-1"
          >
            <Sparkles className="w-3 h-3" />
            Powered by Gemini
          </a>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12 md:py-16">
        
        {/* Hero Section */}
        <div className={`text-center transition-all duration-500 ${status === GenerationStatus.COMPLETE || pendingImage ? 'mb-8' : 'mb-16'}`}>
           <h2 className="text-3xl md:text-5xl font-serif font-bold text-slate-900 mb-4">
            {status === GenerationStatus.COMPLETE ? "The Story Begins" : "Visual Storytelling"}
           </h2>
           <p className="text-slate-500 max-w-2xl mx-auto text-lg leading-relaxed">
             {status === GenerationStatus.COMPLETE 
               ? "Here is the opening chapter inspired by your vision."
               : "Upload an image and let our AI ghostwriter craft a compelling opening paragraph, brought to life with expressive narration and sound effects."}
           </p>
        </div>

        {/* Content Area */}
        <div className="flex flex-col items-center justify-center w-full min-h-[400px]">
          
          {/* 1. IDLE: Show Upload Zone if no image selected yet */}
          {status === GenerationStatus.IDLE && !pendingImage && (
             <UploadZone 
                onImageSelected={handleImageSelected} 
                isProcessing={false} 
             />
          )}

          {/* 2. IDLE but Image Selected: Show Drafting UI */}
          {status === GenerationStatus.IDLE && pendingImage && (
            <div className="w-full max-w-5xl mx-auto bg-white rounded-xl shadow-xl overflow-hidden flex flex-col md:flex-row animate-in fade-in zoom-in-95 duration-300 border border-slate-100">
               {/* Image Preview */}
               <div className="md:w-1/3 relative bg-slate-100 min-h-[200px] group">
                  <img 
                    src={`data:${pendingImage.mimeType};base64,${pendingImage.base64}`} 
                    alt="Draft inspiration" 
                    className="w-full h-full object-cover"
                  />
                  <button 
                    onClick={clearPendingImage}
                    className="absolute top-4 left-4 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full backdrop-blur-sm transition-all"
                    title="Remove image"
                  >
                    <X className="w-4 h-4" />
                  </button>
               </div>

               {/* Context Input */}
               <div className="md:w-2/3 p-6 md:p-8 flex flex-col">
                  <div className="flex items-center gap-2 mb-6 text-indigo-600 border-b border-slate-100 pb-4">
                    <PenTool className="w-5 h-5" />
                    <h3 className="font-serif font-bold text-lg">Customize Story</h3>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    {/* Language Selector */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wider flex items-center gap-1">
                         <Globe className="w-3 h-3" /> Language
                      </label>
                      <select 
                        value={selectedLanguage}
                        onChange={(e) => setSelectedLanguage(e.target.value)}
                        className="w-full p-2.5 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all text-slate-700 cursor-pointer text-sm"
                      >
                        {LANGUAGES.map((lang) => (
                          <option key={lang} value={lang}>{lang}</option>
                        ))}
                      </select>
                    </div>

                    {/* Tone Selector */}
                    <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wider flex items-center gap-1">
                            <Sparkles className="w-3 h-3" /> Tone
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                        {TONES.map((t) => (
                            <button
                            key={t.id}
                            onClick={() => setSelectedTone(t.id)}
                            className={`flex items-center justify-center gap-1.5 p-2 rounded-lg border text-xs font-medium transition-all
                                ${selectedTone === t.id 
                                ? 'border-indigo-500 bg-indigo-50 text-indigo-700 ring-1 ring-indigo-500' 
                                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                                }
                            `}
                            >
                            <t.icon className="w-3.5 h-3.5" />
                            {t.label}
                            </button>
                        ))}
                        </div>
                    </div>
                  </div>

                  {/* Sound Effects Options */}
                  <div className="mb-6">
                    <label className="block text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wider flex items-center gap-1">
                       <Volume2 className="w-3 h-3" /> Sound Effects
                    </label>
                    <p className="text-xs text-slate-400 mb-3">Select effects and adjust their intensity.</p>
                    
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {SFX_OPTIONS.map((sfx) => {
                        const isSelected = selectedSfx[sfx.id] !== undefined;
                        const volume = isSelected ? selectedSfx[sfx.id] : 0.8;

                        return (
                          <div 
                            key={sfx.id} 
                            className={`border rounded-lg p-2 transition-all ${isSelected ? 'bg-amber-50 border-amber-300 ring-1 ring-amber-200' : 'bg-white border-slate-200 hover:border-slate-300'}`}
                          >
                            <button
                              onClick={() => toggleSfx(sfx.id)}
                              className={`w-full flex items-center gap-2 text-xs font-medium mb-2 ${isSelected ? 'text-amber-800' : 'text-slate-500'}`}
                            >
                              <sfx.icon className={`w-3 h-3 ${isSelected ? 'text-amber-600' : 'text-slate-400'}`} />
                              {sfx.label}
                            </button>
                            
                            {isSelected && (
                              <div className="flex items-center gap-1 px-1">
                                <span className="text-[10px] text-amber-600/70">Vol</span>
                                <input 
                                  type="range" 
                                  min="0.1" 
                                  max="1.0" 
                                  step="0.1"
                                  value={volume}
                                  onChange={(e) => setSfxVolume(sfx.id, parseFloat(e.target.value))}
                                  className="w-full h-1 bg-amber-200 rounded-lg appearance-none cursor-pointer accent-amber-600"
                                />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex-grow mb-6">
                    <label className="block text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wider">
                      Context Details
                    </label>
                    <textarea
                      value={userContext}
                      onChange={(e) => setUserContext(e.target.value)}
                      placeholder="E.g., The character is hiding from a storm..."
                      className="w-full h-20 p-3 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none resize-none transition-all text-slate-700 placeholder:text-slate-400 text-sm"
                    />
                  </div>

                  <button 
                    onClick={handleGenerateClick}
                    className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold shadow-lg hover:shadow-indigo-200 transition-all flex items-center justify-center gap-2 group"
                  >
                    <span>Generate Story</span>
                    <Sparkles className="w-4 h-4 group-hover:scale-110 transition-transform" />
                  </button>
               </div>
            </div>
          )}

          {/* 3. ANALYZING: Loading State */}
          {status === GenerationStatus.ANALYZING && (
            <div className="w-full max-w-xl h-80 flex flex-col items-center justify-center bg-white rounded-xl shadow-sm border border-slate-200 p-8 animate-pulse">
              <div className="relative w-16 h-16 mb-6">
                 <div className="absolute inset-0 border-4 border-slate-100 rounded-full"></div>
                 <div className="absolute inset-0 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin"></div>
              </div>
              <h3 className="text-xl font-serif text-slate-800 mb-2">Weaving the narrative...</h3>
              <p className="text-slate-400 text-sm">Composing audio soundscapes...</p>
            </div>
          )}

          {/* 4. COMPLETE: Show Result */}
          {status === GenerationStatus.COMPLETE && storyData && (
            <StoryCard 
              story={storyData.text}
              imageUrl={storyData.imageUrl}
              onReset={handleReset}
              sfxConfig={selectedSfx}
            />
          )}
        </div>

      </main>

    </div>
  );
};

export default App;
