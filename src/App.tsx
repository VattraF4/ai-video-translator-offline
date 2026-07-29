import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { VideoPlayer } from './components/VideoPlayer';
import { ScriptEditor } from './components/ScriptEditor';
import { VoiceStudio } from './components/VoiceStudio';
import { UploadModal } from './components/UploadModal';
import { ExportModal } from './components/ExportModal';
import { DubbingProject, DubbingSegment, PresetVideo, VoicePersona } from './types';
import { AVAILABLE_VOICES, PRESET_VIDEOS } from './data/presets';
import { speakWebSpeech } from './utils/audio';
import { Film, Sparkles, RefreshCw, AlertCircle, Volume2, CheckCircle2, Wifi, WifiOff, Play, Download } from 'lucide-react';

export default function App() {
  const defaultPreset = PRESET_VIDEOS[0];

  const [project, setProject] = useState<DubbingProject>({
    id: defaultPreset.id,
    title: defaultPreset.title,
    sourceLanguage: defaultPreset.sourceLanguage,
    targetLanguage: defaultPreset.targetLanguage,
    videoUrl: defaultPreset.videoUrl,
    videoDuration: defaultPreset.duration,
    createdAt: new Date().toISOString(),
    status: 'ready',
    segments: defaultPreset.sampleSegments,
    selectedVoice: AVAILABLE_VOICES[0], // Kore (Warm Female)
    originalAudioVolume: 0.25, // Keep low background music
    dubbedAudioVolume: 1.0, // High dubbed speech
    globalToneStyle: 'Natural Conversational with preserved original emotion',
    duckOriginalAudio: true,
  });

  const [currentTime, setCurrentTime] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [activeSegmentId, setActiveSegmentId] = useState<string | undefined>(undefined);
  const [isDubbingBatch, setIsDubbingBatch] = useState<boolean>(false);
  const [isProcessingVideo, setIsProcessingVideo] = useState<boolean>(false);
  const [hasApiKey, setHasApiKey] = useState<boolean>(false);
  const [isOfflineMode, setIsOfflineMode] = useState<boolean>(true);
  const [notification, setNotification] = useState<{ type: 'info' | 'success' | 'error'; message: string } | null>(null);

  // Modals state
  const [isVoiceStudioOpen, setIsVoiceStudioOpen] = useState<boolean>(false);
  const [isUploadOpen, setIsUploadOpen] = useState<boolean>(false);
  const [isExportOpen, setIsExportOpen] = useState<boolean>(false);

  // Check backend server health
  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => {
        if (data.hasApiKey !== undefined) {
          setHasApiKey(data.hasApiKey);
          if (!data.hasApiKey) {
            setIsOfflineMode(true);
          }
        }
      })
      .catch(() => console.warn('Backend server connecting...'));
  }, []);

  // Show auto toast message
  const showToast = (message: string, type: 'info' | 'success' | 'error' = 'info') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  // Generate TTS Audio for a single segment (Offline Web Speech)
  const handleGenerateSegmentAudio = async (segmentId: string) => {
    const seg = project.segments.find((s) => s.id === segmentId);
    if (!seg || !seg.translatedText) return;

    // Set segment state to generating
    setProject((prev) => ({
      ...prev,
      segments: prev.segments.map((s) =>
        s.id === segmentId ? { ...s, audioStatus: 'generating' } : s
      ),
    }));

    // Set segment state to ready immediately
    setProject((prev) => ({
      ...prev,
      segments: prev.segments.map((s) =>
        s.id === segmentId
          ? { ...s, audioStatus: 'ready', audioUrl: '' }
          : s
      ),
    }));

    // Trigger Web Speech synthesis
    speakWebSpeech(seg.translatedText, 'km-KH');
    showToast('Generated Khmer offline voice for line!', 'success');
  };

  // Batch Dubbing for all segments in sequence
  const handleBatchDub = async () => {
    setIsDubbingBatch(true);
    showToast('Starting AI Voice Dubbing for all script lines...', 'info');

    for (const seg of project.segments) {
      await handleGenerateSegmentAudio(seg.id);
    }

    setIsDubbingBatch(false);
    showToast('All script lines successfully dubbed into Khmer!', 'success');
  };

  // Update Segment Fields
  const handleUpdateSegment = (
    segmentId: string,
    updatedFields: Partial<DubbingSegment>
  ) => {
    setProject((prev) => ({
      ...prev,
      segments: prev.segments.map((s) =>
        s.id === segmentId ? { ...s, ...updatedFields } : s
      ),
    }));
  };

  // Delete Segment
  const handleDeleteSegment = (segmentId: string) => {
    setProject((prev) => ({
      ...prev,
      segments: prev.segments.filter((s) => s.id !== segmentId),
    }));
    showToast('Script line deleted', 'info');
  };

  // Add New Segment
  const handleAddSegment = () => {
    const lastSeg = project.segments[project.segments.length - 1];
    const newStart = lastSeg ? lastSeg.endTime + 0.2 : 0;
    const newEnd = newStart + 3.0;

    const newSeg: DubbingSegment = {
      id: `seg-custom-${Date.now()}`,
      startTime: parseFloat(newStart.toFixed(1)),
      endTime: parseFloat(newEnd.toFixed(1)),
      speakerId: 'spk-1',
      speakerName: 'Speaker 1',
      originalText: '新增中文对话内容',
      translatedText: 'សូមបញ្ចូលអត្ថបទបកប្រែជាភាសាខ្មែរនៅទីនេះ',
      detectedTone: 'Friendly',
      emotionTag: 'cheerful',
      audioStatus: 'idle',
      speechRate: 1.0,
      pitch: 0,
    };

    setProject((prev) => ({
      ...prev,
      segments: [...prev.segments, newSeg],
    }));
  };

  // Select Preset Video
  const handleSelectPreset = (preset: PresetVideo) => {
    setProject({
      id: preset.id,
      title: preset.title,
      sourceLanguage: preset.sourceLanguage,
      targetLanguage: preset.targetLanguage,
      videoUrl: preset.videoUrl,
      videoDuration: preset.duration,
      createdAt: new Date().toISOString(),
      status: 'ready',
      segments: preset.sampleSegments,
      selectedVoice: project.selectedVoice,
      originalAudioVolume: 0.25,
      dubbedAudioVolume: 1.0,
      globalToneStyle: 'Natural Conversational',
      duckOriginalAudio: true,
    });
    setIsUploadOpen(false);
    showToast(`Loaded "${preset.title}"`, 'success');
  };

  // Upload Custom Video/Audio File
  const handleUploadCustomVideo = async (
    file: File,
    sourceLang: string,
    targetLang: string
  ) => {
    setIsProcessingVideo(true);
    showToast('Uploading and analyzing video speech script with Gemini AI...', 'info');

    try {
      const videoObjectUrl = URL.createObjectURL(file);

      // Convert file to base64 for Gemini Analysis
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = async () => {
        const base64Data = reader.result as string;

        const res = await fetch('/api/transcribe-translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            videoBase64: base64Data,
            videoMimeType: file.type || 'video/mp4',
            sourceLanguage: sourceLang,
            targetLanguage: targetLang,
            videoDuration: 30,
          }),
        });

        const data = await res.json();
        setIsProcessingVideo(false);

        if (data.success && data.data && data.data.segments) {
          const newSegments: DubbingSegment[] = data.data.segments.map(
            (seg: any, idx: number) => ({
              id: seg.id || `seg-${idx + 1}`,
              startTime: seg.startTime || idx * 3.5,
              endTime: seg.endTime || (idx + 1) * 3.5,
              speakerId: seg.speakerId || 'spk-1',
              speakerName: seg.speakerName || 'Main Speaker',
              originalText: seg.originalText || '',
              translatedText: seg.translatedText || '',
              detectedTone: seg.detectedTone || 'Friendly',
              emotionTag: seg.emotionTag || 'cheerful',
              audioStatus: 'idle',
              speechRate: seg.speechRate || 1.0,
              pitch: 0,
            })
          );

          setProject({
            id: `proj-${Date.now()}`,
            title: file.name,
            sourceLanguage: sourceLang,
            targetLanguage: targetLang,
            videoUrl: videoObjectUrl,
            videoDuration: 30,
            createdAt: new Date().toISOString(),
            status: 'ready',
            segments: newSegments,
            selectedVoice: project.selectedVoice,
            originalAudioVolume: 0.25,
            dubbedAudioVolume: 1.0,
            globalToneStyle: 'Preserved Original Emotion',
            duckOriginalAudio: true,
          });

          setIsUploadOpen(false);
          showToast('Script transcribed and translated into Khmer!', 'success');
        } else {
          throw new Error(data.error || 'Failed to analyze video');
        }
      };
    } catch (err: any) {
      console.error('Error processing custom video:', err);
      setIsProcessingVideo(false);
      showToast(`Processing failed: ${err.message}`, 'error');
    }
  };

  return (
    <div className="flex h-screen w-full bg-slate-50 font-sans text-slate-900 overflow-hidden selection:bg-indigo-500 selection:text-white">
      {/* Navigation Sidebar */}
      <aside className="w-16 flex flex-col items-center py-6 bg-slate-900 text-white shrink-0 z-20">
        <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center mb-8 shadow-lg font-bold text-xl text-white">
          V
        </div>
        <nav className="flex flex-col gap-6">
          <button
            onClick={() => showToast('Dashboard View', 'info')}
            className="p-2 bg-slate-800 rounded-lg text-indigo-400 hover:text-white transition-colors"
            title="Dashboard"
          >
            <Film className="w-5 h-5" />
          </button>
          <button
            onClick={() => setIsUploadOpen(true)}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
            title="Video Projects"
          >
            <Sparkles className="w-5 h-5" />
          </button>
          <button
            onClick={() => setIsVoiceStudioOpen(true)}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
            title="Voice Studio"
          >
            <Volume2 className="w-5 h-5" />
          </button>
          <button
            onClick={() => setIsExportOpen(true)}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
            title="Export Options"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
        </nav>
        <div className="mt-auto mb-2">
          <div className="w-8 h-8 rounded-full bg-indigo-600 border border-indigo-400 flex items-center justify-center font-bold text-xs">
            AI
          </div>
        </div>
      </aside>

      {/* Main Workspace Area */}
      <main className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Top Header */}
        <Header
          onOpenUpload={() => setIsUploadOpen(true)}
          onOpenVoiceStudio={() => setIsVoiceStudioOpen(true)}
          onOpenExport={() => setIsExportOpen(true)}
          onBatchDub={handleBatchDub}
          isDubbingBatch={isDubbingBatch}
          sourceLang={project.sourceLanguage}
          targetLang={project.targetLanguage}
          hasApiKey={hasApiKey}
          isOfflineMode={isOfflineMode}
          onToggleOfflineMode={() => {
            const nextMode = !isOfflineMode;
            setIsOfflineMode(nextMode);
            showToast(
              nextMode
                ? 'Switched to Offline Mode (Web Speech Synthesis)'
                : 'Switched to Online AI Mode (Gemini)',
              'info'
            );
          }}
        />

        {/* Toast Notification Banner */}
        {notification && (
          <div
            className={`fixed top-16 right-6 z-50 px-4 py-2.5 rounded-xl border shadow-xl flex items-center space-x-2 text-xs font-semibold backdrop-blur-md transition-all animate-bounce ${notification.type === 'success'
                ? 'bg-emerald-900/90 border-emerald-500 text-emerald-100'
                : notification.type === 'error'
                  ? 'bg-rose-900/90 border-rose-500 text-rose-100'
                  : 'bg-indigo-900/90 border-indigo-500 text-indigo-100'
              }`}
          >
            {notification.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
            {notification.type === 'error' && <AlertCircle className="w-4 h-4 text-rose-400" />}
            {notification.type === 'info' && <Sparkles className="w-4 h-4 text-indigo-400 animate-spin" />}
            <span>{notification.message}</span>
          </div>
        )}

        {/* Studio Grid Area */}
        <div className="flex-1 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden p-4 gap-4 bg-slate-50">
          {/* Left: Video Player & Script Editor Table */}
          <div className="flex-1 flex flex-col gap-4 min-w-0 h-full overflow-y-auto custom-scrollbar">
            {/* Video Player */}
            <VideoPlayer
              videoUrl={project.videoUrl}
              segments={project.segments}
              currentTime={currentTime}
              setCurrentTime={setCurrentTime}
              originalVolume={project.originalAudioVolume}
              setOriginalVolume={(vol) =>
                setProject((prev) => ({ ...prev, originalAudioVolume: vol }))
              }
              dubbedVolume={project.dubbedAudioVolume}
              setDubbedVolume={(vol) =>
                setProject((prev) => ({ ...prev, dubbedAudioVolume: vol }))
              }
              duckOriginal={project.duckOriginalAudio}
              setDuckOriginal={(duck) =>
                setProject((prev) => ({ ...prev, duckOriginalAudio: duck }))
              }
              targetLang={project.targetLanguage}
              sourceLang={project.sourceLanguage}
              activeSegmentId={activeSegmentId}
              onSelectSegment={(id) => setActiveSegmentId(id)}
              isPlaying={isPlaying}
              setIsPlaying={setIsPlaying}
            />

            {/* Script Synchronization & Dubbing Editor Table */}
            <div className="flex-1 min-h-[360px]">
              <ScriptEditor
                segments={project.segments}
                onUpdateSegment={handleUpdateSegment}
                onGenerateSegmentAudio={handleGenerateSegmentAudio}
                onDeleteSegment={handleDeleteSegment}
                onAddSegment={handleAddSegment}
                onSeekTo={(time) => {
                  setCurrentTime(time);
                  setIsPlaying(true);
                }}
                activeSegmentId={activeSegmentId}
                sourceLang={project.sourceLanguage}
                targetLang={project.targetLanguage}
              />
            </div>
          </div>

          {/* Right Sidebar: Translation & AI Voice Controls */}
          <div className="w-full lg:w-72 flex flex-col gap-4 shrink-0 overflow-y-auto">
            {/* Translation Engine Box */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <h3 className="text-sm font-semibold mb-4 text-slate-800">Translation Engine</h3>

              <div className="space-y-4">
                <div>
                  <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1.5">
                    Source Language
                  </label>
                  <div className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg flex items-center gap-2">
                    <span className="text-lg">🇨🇳</span>
                    <span className="text-sm text-slate-700 font-medium">{project.sourceLanguage}</span>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1.5">
                    Target Language
                  </label>
                  <div className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg flex items-center gap-2">
                    <span className="text-lg">🇰🇭</span>
                    <span className="text-sm font-semibold text-slate-900">{project.targetLanguage}</span>
                  </div>
                </div>

                <div className="pt-2 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-600">Automatic Script Gen</span>
                    <div className="w-8 h-4 bg-indigo-500 rounded-full relative cursor-pointer">
                      <div className="absolute right-0.5 top-0.5 w-3 h-3 bg-white rounded-full"></div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-600">Keyword Glossaries</span>
                    <div className="w-8 h-4 bg-slate-300 rounded-full relative cursor-pointer">
                      <div className="absolute left-0.5 top-0.5 w-3 h-3 bg-white rounded-full"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* AI Voice Dubbing Config Box */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <h3 className="text-sm font-semibold mb-4 text-slate-800">AI Voice Dubbing</h3>

              <div className="space-y-4">
                <div
                  onClick={() => setIsVoiceStudioOpen(true)}
                  className="p-3 border border-indigo-100 bg-indigo-50/40 rounded-lg cursor-pointer hover:border-indigo-300 transition"
                >
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
                      <Volume2 className="w-4 h-4 text-indigo-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">
                        {project.selectedVoice.name}
                      </p>
                      <p className="text-[10px] text-slate-500 truncate">
                        {project.selectedVoice.gender} • Offline TTS
                      </p>
                    </div>
                  </div>
                  <div className="h-1 w-full bg-indigo-100 rounded-full overflow-hidden">
                    <div className="h-full w-2/3 bg-indigo-500"></div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-[10px] mb-1 uppercase font-bold text-slate-400">
                      <span>Tone Matching</span>
                      <span className="text-indigo-600">94%</span>
                    </div>
                    <input
                      type="range"
                      className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                      defaultValue={94}
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-[10px] mb-1 uppercase font-bold text-slate-400">
                      <span>Speech Rate</span>
                      <span className="text-indigo-600">1.0x</span>
                    </div>
                    <input
                      type="range"
                      className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                      defaultValue={50}
                    />
                  </div>
                </div>

                <button
                  onClick={handleBatchDub}
                  disabled={isDubbingBatch}
                  className="w-full py-2 bg-slate-900 text-white text-xs font-bold rounded-lg hover:bg-black transition-all shadow disabled:opacity-50"
                >
                  {isDubbingBatch ? 'Dubbing in progress...' : 'Regenerate AI Voice'}
                </button>
              </div>
            </div>

            {/* Full Script Audio Export Box */}
            <div className="mt-auto bg-slate-900 rounded-xl p-5 text-white shadow-md flex flex-col gap-3">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  Full Script Audio
                </span>
              </div>
              <button
                onClick={async () => {
                  showToast('Generating full script audio...', 'info');
                  try {
                    const texts = project.segments.map(s => s.translatedText);
                    const tl = project.targetLanguage.toLowerCase();
                    const targetLang = tl.includes('khmer') || tl.includes('km') ? 'km' : (tl.includes('chinese') || tl.includes('zh') ? 'zh-CN' : project.targetLanguage.split('-')[0].trim());
                    const res = await fetch('/api/google-tts-batch', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ texts, lang: targetLang })
                    });
                    if (!res.ok) throw new Error('Failed');
                    const blob = await res.blob();
                    const url = URL.createObjectURL(blob);
                    const audio = new Audio(url);
                    audio.play();
                    audio.onended = () => URL.revokeObjectURL(url);
                    showToast('Playing full script audio!', 'success');
                  } catch (e) {
                    showToast('Failed to play full audio', 'error');
                  }
                }}
                className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg transition-all shadow flex items-center justify-center gap-2"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                Play Full Audio
              </button>
              
              <button
                onClick={async () => {
                  showToast('Preparing full audio download...', 'info');
                  try {
                    const texts = project.segments.map(s => s.translatedText);
                    const tl = project.targetLanguage.toLowerCase();
                    const targetLang = tl.includes('khmer') || tl.includes('km') ? 'km' : (tl.includes('chinese') || tl.includes('zh') ? 'zh-CN' : project.targetLanguage.split('-')[0].trim());
                    const res = await fetch('/api/google-tts-batch', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ texts, lang: targetLang })
                    });
                    if (!res.ok) throw new Error('Failed');
                    const blob = await res.blob();
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `full-script-audio-${targetLang}.mp3`;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    URL.revokeObjectURL(url);
                    showToast('Downloaded full script audio!', 'success');
                  } catch (e) {
                    showToast('Failed to download audio', 'error');
                  }
                }}
                className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-lg transition-all shadow flex items-center justify-center gap-2"
              >
                <Download className="w-3.5 h-3.5" />
                Download Full Audio
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Modals */}
      <VoiceStudio
        isOpen={isVoiceStudioOpen}
        onClose={() => setIsVoiceStudioOpen(false)}
        selectedVoice={project.selectedVoice}
        onSelectVoice={(v) => {
          setProject((prev) => ({ ...prev, selectedVoice: v }));
          showToast(`Selected voice persona: ${v.name}`, 'info');
        }}
        targetLang={project.targetLanguage}
      />

      <UploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onSelectPreset={handleSelectPreset}
        onUploadCustomVideo={handleUploadCustomVideo}
        isProcessing={isProcessingVideo}
      />

      <ExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        project={project}
      />
    </div>
  );
}
