import React, { useState } from 'react';
import { Upload, Film, Sparkles, Languages, Check, X, ArrowRight, Video } from 'lucide-react';
import { PresetVideo } from '../types';
import { PRESET_VIDEOS } from '../data/presets';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPreset: (preset: PresetVideo) => void;
  onUploadCustomVideo: (file: File, sourceLang: string, targetLang: string) => void;
  isProcessing: boolean;
}

export const UploadModal: React.FC<UploadModalProps> = ({
  isOpen,
  onClose,
  onSelectPreset,
  onUploadCustomVideo,
  isProcessing,
}) => {
  const [activeTab, setActiveTab] = useState<'presets' | 'custom'>('presets');
  const [sourceLang, setSourceLang] = useState('Chinese (Mandarin)');
  const [targetLang, setTargetLang] = useState('Khmer (ភាសាខ្មែរ)');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedFile) {
      onUploadCustomVideo(selectedFile, sourceLang, targetLang);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-3xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
              <Film className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Select Video for AI Voice Dubbing</h2>
              <p className="text-xs text-slate-500">
                Choose a Chinese demo video or upload your own video file
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-200 bg-white px-6 pt-3 space-x-6">
          <button
            onClick={() => setActiveTab('presets')}
            className={`pb-3 text-xs font-bold transition border-b-2 flex items-center space-x-2 ${
              activeTab === 'presets'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Preloaded Demo Videos (Chinese)</span>
          </button>

          <button
            onClick={() => setActiveTab('custom')}
            className={`pb-3 text-xs font-bold transition border-b-2 flex items-center space-x-2 ${
              activeTab === 'custom'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Your Video / Audio</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {activeTab === 'presets' ? (
            <div className="space-y-4">
              <p className="text-xs text-slate-500">
                Test instant AI voice dubbing with Chinese sample videos pre-transcribed and mapped to Khmer tone presets:
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {PRESET_VIDEOS.map((preset) => (
                  <div
                    key={preset.id}
                    onClick={() => onSelectPreset(preset)}
                    className="group bg-white border border-slate-200 hover:border-indigo-500 rounded-xl overflow-hidden cursor-pointer transition-all hover:shadow-md flex flex-col"
                  >
                    <div className="relative aspect-video bg-slate-100 overflow-hidden">
                      <img
                        src={preset.thumbnail}
                        alt={preset.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      />
                      <span className="absolute bottom-2 left-2 bg-slate-900/90 text-white text-[10px] font-bold px-2 py-0.5 rounded-md backdrop-blur-sm">
                        {preset.category}
                      </span>
                    </div>

                    <div className="p-3.5 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="font-bold text-slate-900 text-xs line-clamp-1 mb-1 group-hover:text-indigo-600">
                          {preset.title}
                        </h3>
                        <p className="text-[11px] text-slate-500 line-clamp-2 leading-snug">
                          {preset.description}
                        </p>
                      </div>

                      <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500">
                        <span className="text-indigo-600 font-semibold">{preset.sourceLanguage} ➔ {preset.targetLanguage}</span>
                        <span className="flex items-center text-indigo-600 font-bold group-hover:translate-x-1 transition">
                          Start <ArrowRight className="w-3 h-3 ml-0.5" />
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* Custom Upload Form */
            <form onSubmit={handleCustomSubmit} className="space-y-5">
              {/* Language Selection */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Original Video Language
                  </label>
                  <select
                    value={sourceLang}
                    onChange={(e) => setSourceLang(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 outline-none focus:border-indigo-500"
                  >
                    <option value="Chinese (Mandarin)">Chinese (Mandarin) 中文</option>
                    <option value="English">English</option>
                    <option value="Spanish">Spanish Español</option>
                    <option value="Japanese">Japanese 日本語</option>
                    <option value="Korean">Korean 한국어</option>
                    <option value="French">French Français</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Target AI Voice Language
                  </label>
                  <select
                    value={targetLang}
                    onChange={(e) => setTargetLang(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 outline-none focus:border-indigo-500"
                  >
                    <option value="Khmer (ភាសាខ្មែរ)">Khmer (ភាសាខ្មែរ)</option>
                    <option value="English">English</option>
                    <option value="Spanish">Spanish</option>
                    <option value="Japanese">Japanese</option>
                    <option value="Thai">Thai (ไทย)</option>
                    <option value="Vietnamese">Vietnamese (Tiếng Việt)</option>
                  </select>
                </div>
              </div>

              {/* Drag & Drop File Zone */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Select Video or Audio File
                </label>
                <div className="border-2 border-dashed border-slate-200 hover:border-indigo-500 rounded-xl p-8 text-center bg-slate-50/50 transition cursor-pointer relative">
                  <input
                    type="file"
                    accept="video/*,audio/*"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <div className="p-3 bg-indigo-50 text-indigo-600 rounded-full">
                      <Video className="w-6 h-6" />
                    </div>
                    {selectedFile ? (
                      <div>
                        <p className="text-sm font-bold text-indigo-600">{selectedFile.name}</p>
                        <p className="text-xs text-slate-500">
                          {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                        </p>
                      </div>
                    ) : (
                      <div>
                        <p className="text-sm font-semibold text-slate-800">
                          Click or drag MP4, WebM, MOV or MP3 file here
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          AI will transcribe speech, preserve vocal tone, and translate into {targetLang}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={!selectedFile || isProcessing}
                  className="px-6 py-2.5 rounded-lg bg-slate-900 hover:bg-black text-white text-xs font-bold transition shadow-sm disabled:opacity-50 flex items-center space-x-2"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{isProcessing ? 'Transcribing & Analyzing...' : 'Transcribe & Dub Video'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
