import React, { useState } from 'react';
import { Mic, Volume2, Sparkles, Check, Sliders, Play, RefreshCw, X } from 'lucide-react';
import { VoicePersona } from '../types';
import { AVAILABLE_VOICES } from '../data/presets';

interface VoiceStudioProps {
  isOpen: boolean;
  onClose: () => void;
  selectedVoice: VoicePersona;
  onSelectVoice: (voice: VoicePersona) => void;
  targetLang: string;
}

export const VoiceStudio: React.FC<VoiceStudioProps> = ({
  isOpen,
  onClose,
  selectedVoice,
  onSelectVoice,
  targetLang,
}) => {
  const [testingVoiceId, setTestingVoiceId] = useState<string | null>(null);
  const [previewAudioUrl, setPreviewAudioUrl] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleTestVoice = async (voice: VoicePersona) => {
    try {
      setTestingVoiceId(voice.id);
      setPreviewAudioUrl(null);

      const sampleText =
        targetLang.includes('Khmer') || targetLang.includes('ខ្មែរ')
          ? 'សួស្តី! ខ្ញុំជាសំឡេង AI ឆ្លាតវៃ សម្រាប់បកប្រែវីដេអូ។'
          : `Hello! I am ${voice.name}, ready to dub your video content seamlessly.`;

      const res = await fetch('/api/generate-tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: sampleText,
          voiceName: voice.voiceName,
          emotionTag: 'cheerful',
          detectedTone: 'Friendly Sample',
          targetLanguage: targetLang,
        }),
      });

      const data = await res.json();
      if (data.success && data.base64Pcm) {
        const { pcmToWavDataUri } = await import('../utils/audio');
        const wavUrl = pcmToWavDataUri(data.base64Pcm);
        setPreviewAudioUrl(wavUrl);

        const audio = new Audio(wavUrl);
        audio.play().catch((err) => console.error(err));
      }
    } catch (err) {
      console.error('Failed to test voice:', err);
    } finally {
      setTestingVoiceId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
              <Mic className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">AI Voice Studio & Tone Tuning</h2>
              <p className="text-xs text-slate-500">Select AI voice persona for dubbing into {targetLang}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Voice Selection Grid */}
        <div className="p-6 space-y-4 overflow-y-auto flex-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {AVAILABLE_VOICES.map((voice) => {
              const isSelected = selectedVoice.id === voice.id;
              const isTesting = testingVoiceId === voice.id;

              return (
                <div
                  key={voice.id}
                  onClick={() => onSelectVoice(voice)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-indigo-50/50 border-indigo-500 ring-1 ring-indigo-500/20 shadow-sm'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="font-bold text-sm text-slate-900 flex items-center space-x-1.5">
                        <span>{voice.name}</span>
                        {isSelected && <Check className="w-4 h-4 text-indigo-600" />}
                      </h3>
                      <span className="text-[10px] uppercase font-semibold text-slate-400">
                        {voice.gender} • Offline TTS Voice
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleTestVoice(voice);
                      }}
                      disabled={isTesting}
                      className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition"
                      title="Test Voice Sample"
                    >
                      {isTesting ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Play className="w-3.5 h-3.5 fill-current" />
                      )}
                    </button>
                  </div>

                  <p className="text-xs text-slate-600 mb-3 leading-relaxed">{voice.description}</p>

                  <div className="flex flex-wrap gap-1">
                    {voice.toneCapabilities.map((tone) => (
                      <span
                        key={tone}
                        className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded border border-slate-200 font-medium"
                      >
                        {tone}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-slate-900 hover:bg-black text-white font-semibold text-xs transition shadow-sm"
          >
            Apply Selected Voice
          </button>
        </div>
      </div>
    </div>
  );
};
