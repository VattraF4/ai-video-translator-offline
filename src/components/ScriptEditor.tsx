import React, { useState } from 'react';
import {
  Volume2,
  RefreshCw,
  Clock,
  Sparkles,
  Edit3,
  Trash2,
  Plus,
  Search,
  MessageSquare,
  Sliders,
  CheckCircle2,
  AlertCircle,
  Play
} from 'lucide-react';
import { DubbingSegment, EmotionTone } from '../types';
import { formatTime, speakWebSpeech } from '../utils/audio';

interface ScriptEditorProps {
  segments: DubbingSegment[];
  onUpdateSegment: (segmentId: string, updatedFields: Partial<DubbingSegment>) => void;
  onGenerateSegmentAudio: (segmentId: string) => void;
  onDeleteSegment: (segmentId: string) => void;
  onAddSegment: () => void;
  onSeekTo: (time: number) => void;
  activeSegmentId?: string;
  sourceLang: string;
  targetLang: string;
}

const EMOTION_BADGES: Record<EmotionTone, { label: string; bg: string; text: string }> = {
  cheerful: { label: 'Cheerful & Upbeat', bg: 'bg-emerald-500/10 border-emerald-500/30', text: 'text-emerald-400' },
  dramatic: { label: 'Dramatic & Intense', bg: 'bg-purple-500/10 border-purple-500/30', text: 'text-purple-400' },
  calm: { label: 'Calm & Relaxed', bg: 'bg-blue-500/10 border-blue-500/30', text: 'text-blue-400' },
  urgent: { label: 'Urgent & Fast', bg: 'bg-amber-500/10 border-amber-500/30', text: 'text-amber-400' },
  authoritative: { label: 'Authoritative', bg: 'bg-indigo-500/10 border-indigo-500/30', text: 'text-indigo-400' },
  friendly: { label: 'Warm & Friendly', bg: 'bg-pink-500/10 border-pink-500/30', text: 'text-pink-400' },
  whisper: { label: 'Whisper / Soft', bg: 'bg-slate-500/10 border-slate-500/30', text: 'text-slate-400' },
  neutral: { label: 'Neutral Narrative', bg: 'bg-slate-800 border-slate-700', text: 'text-slate-300' },
};

export const ScriptEditor: React.FC<ScriptEditorProps> = ({
  segments,
  onUpdateSegment,
  onGenerateSegmentAudio,
  onDeleteSegment,
  onAddSegment,
  onSeekTo,
  activeSegmentId,
  sourceLang,
  targetLang,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [editingToneId, setEditingToneId] = useState<string | null>(null);

  const filteredSegments = segments.filter(
    (seg) =>
      seg.originalText.toLowerCase().includes(searchTerm.toLowerCase()) ||
      seg.translatedText.toLowerCase().includes(searchTerm.toLowerCase()) ||
      seg.speakerName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div id="script-editor-container" className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-full">
      {/* Script Header Toolbar */}
      <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center space-x-2">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Transcription & Dubbing Editor
          </span>
          <span className="text-[10px] bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full font-semibold">
            {segments.length} lines
          </span>
        </div>

        {/* Sync Offset Badge & Search & Add */}
        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <span className="text-[10px] text-slate-400 hidden md:inline">Sync: 0.12ms offset</span>

          <div className="relative flex-1 sm:w-44">
            <Search className="w-3 h-3 text-slate-400 absolute left-2.5 top-2" />
            <input
              type="text"
              placeholder="Search lines..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-md pl-7 pr-2 py-1 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <button
            onClick={onAddSegment}
            className="flex items-center space-x-1 bg-slate-900 hover:bg-black text-white text-xs font-medium px-2.5 py-1 rounded-md transition shadow-sm"
          >
            <Plus className="w-3 h-3" />
            <span className="hidden sm:inline">Add</span>
          </button>
        </div>
      </div>

      {/* Segment List Table View */}
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {filteredSegments.length === 0 ? (
          <div className="p-8 text-center text-slate-400">
            <p className="text-xs">No script segments found.</p>
          </div>
        ) : (
          <table className="w-full text-xs border-collapse">
            <thead className="sticky top-0 bg-slate-50/95 backdrop-blur-sm border-b border-slate-200 text-slate-400 text-left font-semibold">
              <tr>
                <th className="w-16 py-2 px-3 font-normal">Time</th>
                <th className="py-2 px-3 font-normal">Original ({sourceLang})</th>
                <th className="py-2 px-3 font-normal">Translated ({targetLang})</th>
                <th className="w-24 py-2 px-3 text-right font-normal">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredSegments.map((seg) => {
                const isActive = activeSegmentId === seg.id;
                const duration = seg.endTime - seg.startTime;
                const badge = EMOTION_BADGES[seg.emotionTag] || EMOTION_BADGES.neutral;

                return (
                  <tr
                    key={seg.id}
                    className={`border-b transition-colors ${
                      isActive
                        ? 'bg-indigo-50/70 border-indigo-100'
                        : 'border-slate-100 hover:bg-slate-50/80'
                    }`}
                  >
                    {/* Timestamp */}
                    <td className="py-2.5 px-3 align-top">
                      <button
                        onClick={() => onSeekTo(seg.startTime)}
                        className="text-indigo-600 font-mono text-xs font-semibold hover:underline flex items-center space-x-1"
                        title="Jump to line"
                      >
                        <span>{formatTime(seg.startTime)}</span>
                      </button>
                      <span className="text-[10px] text-slate-400 block font-mono">
                        {duration.toFixed(1)}s
                      </span>
                    </td>

                    {/* Original Text */}
                    <td className="py-2.5 px-3 align-top">
                      <textarea
                        rows={2}
                        value={seg.originalText}
                        onChange={(e) =>
                          onUpdateSegment(seg.id, { originalText: e.target.value })
                        }
                        className="w-full bg-transparent text-slate-700 text-xs resize-none outline-none focus:bg-white focus:p-1 focus:rounded focus:border focus:border-slate-200"
                      />
                      <div className="flex items-center space-x-2 mt-0.5">
                        <span className="text-[10px] text-slate-400 font-semibold">
                          {seg.speakerName}
                        </span>
                        <span className="text-[9px] px-1.5 py-0.2 rounded bg-slate-100 text-slate-500 font-medium">
                          {seg.detectedTone}
                        </span>
                      </div>
                    </td>

                    {/* Translated Text */}
                    <td className="py-2.5 px-3 align-top">
                      <textarea
                        rows={2}
                        value={seg.translatedText}
                        onChange={(e) =>
                          onUpdateSegment(seg.id, { translatedText: e.target.value })
                        }
                        className="w-full bg-transparent text-slate-900 font-semibold text-xs resize-none outline-none focus:bg-white focus:p-1 focus:rounded focus:border focus:border-indigo-300"
                      />
                      {seg.audioStatus === 'ready' && (
                        <span className="text-[10px] text-emerald-600 font-medium flex items-center space-x-1 mt-0.5">
                          <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                          <span>Voice synthesized</span>
                        </span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-2.5 px-3 align-top text-right">
                      <div className="flex items-center justify-end space-x-1">
                        {seg.audioUrl && (
                          <button
                            onClick={() => {
                              const audio = new Audio(seg.audioUrl);
                              audio.play().catch((err) => console.error(err));
                              speakWebSpeech(seg.translatedText, 'km-KH');
                            }}
                            className="p-1 rounded text-emerald-600 hover:bg-emerald-50"
                            title="Play dubbed voice"
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                          </button>
                        )}
                        <button
                          onClick={() => onGenerateSegmentAudio(seg.id)}
                          disabled={seg.audioStatus === 'generating'}
                          className="p-1 rounded text-indigo-600 hover:bg-indigo-50 disabled:opacity-50"
                          title="Generate AI voice for this line"
                        >
                          <Sparkles className={`w-3.5 h-3.5 ${seg.audioStatus === 'generating' ? 'animate-spin' : ''}`} />
                        </button>
                        <button
                          onClick={() => onDeleteSegment(seg.id)}
                          className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                          title="Delete line"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
