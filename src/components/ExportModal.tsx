import React, { useState } from 'react';
import { Download, FileText, FileCode, Check, X, Copy, Music, Sparkles } from 'lucide-react';
import { DubbingProject } from '../types';
import { formatTime } from '../utils/audio';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: DubbingProject;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  project,
}) => {
  const [copiedType, setCopiedType] = useState<string | null>(null);

  if (!isOpen) return null;

  // Generate SRT Format
  const generateSrt = (mode: 'translated' | 'original' | 'dual') => {
    return project.segments
      .map((seg, idx) => {
        const formatSrtTime = (sec: number) => {
          const hrs = Math.floor(sec / 3600);
          const mins = Math.floor((sec % 3600) / 60);
          const secs = Math.floor(sec % 60);
          const ms = Math.floor((sec % 1) * 1000);
          return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(
            secs
          ).padStart(2, '0')},${String(ms).padStart(3, '0')}`;
        };

        let text = seg.translatedText;
        if (mode === 'original') text = seg.originalText;
        if (mode === 'dual') text = `${seg.translatedText}\n${seg.originalText}`;

        return `${idx + 1}\n${formatSrtTime(seg.startTime)} --> ${formatSrtTime(
          seg.endTime
        )}\n${text}\n`;
      })
      .join('\n');
  };

  const handleDownloadFile = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyContent = (content: string, type: string) => {
    navigator.clipboard.writeText(content);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Export Subtitles & Dubbed Audio</h2>
              <p className="text-xs text-slate-500">Download files for video editing or social media publishing</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Options */}
        <div className="p-6 space-y-4 overflow-y-auto flex-1">
          {/* Subtitles Section */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center space-x-2">
              <FileText className="w-4 h-4 text-emerald-600" />
              <span>Subtitles File (.SRT / .VTT)</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Khmer SRT */}
              <div className="bg-white p-3 rounded-lg border border-slate-200 flex flex-col justify-between shadow-sm">
                <div>
                  <h4 className="font-semibold text-xs text-slate-900">{project.targetLanguage} SRT</h4>
                  <p className="text-[10px] text-slate-500">Standard subtitles file</p>
                </div>
                <button
                  onClick={() =>
                    handleDownloadFile(generateSrt('translated'), 'dubbing_khmer.srt', 'text/plain')
                  }
                  className="mt-3 w-full py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition shadow-sm"
                >
                  Download .SRT
                </button>
              </div>

              {/* Dual Language SRT */}
              <div className="bg-white p-3 rounded-lg border border-slate-200 flex flex-col justify-between shadow-sm">
                <div>
                  <h4 className="font-semibold text-xs text-slate-900">Dual Subtitles SRT</h4>
                  <p className="text-[10px] text-slate-500">Khmer + Chinese side-by-side</p>
                </div>
                <button
                  onClick={() =>
                    handleDownloadFile(generateSrt('dual'), 'dubbing_dual.srt', 'text/plain')
                  }
                  className="mt-3 w-full py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition shadow-sm"
                >
                  Download Dual
                </button>
              </div>

              {/* Original SRT */}
              <div className="bg-white p-3 rounded-lg border border-slate-200 flex flex-col justify-between shadow-sm">
                <div>
                  <h4 className="font-semibold text-xs text-slate-900">{project.sourceLanguage} SRT</h4>
                  <p className="text-[10px] text-slate-500">Source transcript</p>
                </div>
                <button
                  onClick={() =>
                    handleDownloadFile(generateSrt('original'), 'transcript_source.srt', 'text/plain')
                  }
                  className="mt-3 w-full py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition"
                >
                  Download Source
                </button>
              </div>
            </div>
          </div>

          {/* Project Backup Export */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center space-x-2">
              <FileCode className="w-4 h-4 text-purple-600" />
              <span>Full Dubbing Project Backup (.JSON)</span>
            </h3>

            <p className="text-xs text-slate-500">
              Export complete project data including translated scripts, timestamp alignments, and voice presets.
            </p>

            <button
              onClick={() =>
                handleDownloadFile(
                  JSON.stringify(project, null, 2),
                  `dubbing_project_${project.id}.json`,
                  'application/json'
                )
              }
              className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-black text-white text-xs font-bold transition shadow-sm"
            >
              Export Project JSON
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-medium transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
