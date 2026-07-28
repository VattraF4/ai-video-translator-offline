import React from 'react';
import { Languages, Mic, Film, Sparkles, Upload, Download, Sliders, Volume2, Wifi, WifiOff } from 'lucide-react';

interface HeaderProps {
  onOpenUpload: () => void;
  onOpenVoiceStudio: () => void;
  onOpenExport: () => void;
  onBatchDub: () => void;
  isDubbingBatch: boolean;
  sourceLang: string;
  targetLang: string;
  hasApiKey: boolean;
  isOfflineMode: boolean;
  onToggleOfflineMode: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenUpload,
  onOpenVoiceStudio,
  onOpenExport,
  onBatchDub,
  isDubbingBatch,
  sourceLang,
  targetLang,
  hasApiKey,
  isOfflineMode,
  onToggleOfflineMode,
}) => {
  return (
    <header id="app-header" className="h-14 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between shrink-0 z-20">
      {/* Left Title & Status Badge */}
      <div className="flex items-center gap-3">
        <h1 className="font-semibold text-slate-800 text-sm sm:text-base truncate max-w-[160px] sm:max-w-xs md:max-w-md">
          Tutorial_AI_Cloud_Computing.mp4
        </h1>
        
        {/* Offline / Online Mode Toggle Badge */}
        <button
          onClick={onToggleOfflineMode}
          title={isOfflineMode ? "Click to switch to Online AI mode" : "Click to switch to Offline mode"}
          className={`px-2.5 py-1 text-xs font-bold rounded-full border transition flex items-center gap-1.5 ${
            isOfflineMode
              ? 'bg-amber-50 text-amber-700 border-amber-300 hover:bg-amber-100'
              : 'bg-emerald-50 text-emerald-700 border-emerald-300 hover:bg-emerald-100'
          }`}
        >
          {isOfflineMode ? (
            <>
              <WifiOff className="w-3 h-3 text-amber-600" />
              <span>Offline Mode (Web Speech)</span>
            </>
          ) : (
            <>
              <Wifi className="w-3 h-3 text-emerald-600" />
              <span>Online AI Mode</span>
            </>
          )}
        </button>
      </div>

      {/* Center: Language Pair */}
      <div className="hidden md:flex items-center space-x-2 bg-slate-100 px-3 py-1 rounded-lg border border-slate-200 text-xs font-medium">
        <Languages className="w-3.5 h-3.5 text-indigo-600" />
        <span className="text-slate-700">{sourceLang}</span>
        <span className="text-indigo-500 font-bold">➔</span>
        <span className="font-bold text-indigo-700">{targetLang}</span>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-2 sm:gap-3">
        <button
          id="export-modal-btn"
          onClick={onOpenExport}
          className="px-3 sm:px-4 py-1.5 text-slate-600 font-medium text-xs sm:text-sm border border-slate-200 rounded-md hover:bg-slate-50 transition shadow-sm flex items-center space-x-1.5"
        >
          <Download className="w-3.5 h-3.5 text-slate-500" />
          <span className="hidden sm:inline">Export SRT</span>
        </button>

        <button
          id="voice-studio-btn"
          onClick={onOpenVoiceStudio}
          className="px-3 sm:px-4 py-1.5 text-slate-600 font-medium text-xs sm:text-sm border border-slate-200 rounded-md hover:bg-slate-50 transition shadow-sm flex items-center space-x-1.5"
        >
          <Sliders className="w-3.5 h-3.5 text-purple-600" />
          <span className="hidden sm:inline">Voice Studio</span>
        </button>

        <button
          id="batch-dub-btn"
          onClick={onBatchDub}
          disabled={isDubbingBatch}
          className="px-3.5 sm:px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs sm:text-sm rounded-md shadow-sm shadow-indigo-200 transition flex items-center space-x-1.5 disabled:opacity-50"
        >
          <Sparkles className={`w-3.5 h-3.5 ${isDubbingBatch ? 'animate-spin' : ''}`} />
          <span>{isDubbingBatch ? 'Dubbing...' : 'Dub All Lines'}</span>
        </button>

        <button
          id="upload-video-btn"
          onClick={onOpenUpload}
          className="px-3.5 sm:px-4 py-1.5 bg-slate-900 hover:bg-black text-white font-medium text-xs sm:text-sm rounded-md transition shadow-sm flex items-center space-x-1.5"
        >
          <Upload className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">New Video</span>
        </button>
      </div>
    </header>
  );
};


