import React, { useRef, useState, useEffect } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  RotateCcw,
  Maximize,
  Sliders,
  Languages,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  FastForward
} from 'lucide-react';
import { DubbingSegment } from '../types';
import { formatTime } from '../utils/audio';

interface VideoPlayerProps {
  videoUrl: string;
  segments: DubbingSegment[];
  currentTime: number;
  setCurrentTime: (time: number) => void;
  originalVolume: number;
  setOriginalVolume: (vol: number) => void;
  dubbedVolume: number;
  setDubbedVolume: (vol: number) => void;
  duckOriginal: boolean;
  setDuckOriginal: (duck: boolean) => void;
  targetLang: string;
  sourceLang: string;
  activeSegmentId?: string;
  onSelectSegment: (id: string) => void;
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  videoUrl,
  segments,
  currentTime,
  setCurrentTime,
  originalVolume,
  setOriginalVolume,
  dubbedVolume,
  setDubbedVolume,
  duckOriginal,
  setDuckOriginal,
  targetLang,
  sourceLang,
  activeSegmentId,
  onSelectSegment,
  isPlaying,
  setIsPlaying,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const playerContainerRef = useRef<HTMLDivElement>(null);

  const [duration, setDuration] = useState<number>(0);
  const [showSubtitles, setShowSubtitles] = useState<boolean>(true);
  const [showSecondarySub, setShowSecondarySub] = useState<boolean>(true);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);
  const [activeDubbedAudioUrl, setActiveDubbedAudioUrl] = useState<string | null>(null);
  const [lastTriggeredSegId, setLastTriggeredSegId] = useState<string | null>(null);
  const [showMixer, setShowMixer] = useState<boolean>(false);

  // Sync Video Volume & Audio Volume
  useEffect(() => {
    if (videoRef.current) {
      // If ducking is active and an audio clip is playing, lower video volume
      const isDubPlaying = activeDubbedAudioUrl && audioRef.current && !audioRef.current.paused;
      const targetVideoVol = isDubPlaying && duckOriginal ? originalVolume * 0.2 : originalVolume;
      videoRef.current.volume = Math.max(0, Math.min(1, targetVideoVol));
    }
  }, [originalVolume, activeDubbedAudioUrl, duckOriginal]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = Math.max(0, Math.min(1, dubbedVolume));
    }
  }, [dubbedVolume]);

  // Sync Playback Speed
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = playbackSpeed;
    }
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackSpeed;
    }
  }, [playbackSpeed]);

  // Sync Is Playing state
  useEffect(() => {
    if (videoRef.current) {
      if (isPlaying && videoRef.current.paused) {
        videoRef.current.play().catch(() => setIsPlaying(false));
      } else if (!isPlaying && !videoRef.current.paused) {
        videoRef.current.pause();
        if (audioRef.current) audioRef.current.pause();
      }
    }
  }, [isPlaying]);

  // Detect active segment during video playback
  const currentSegment = segments.find(
    (seg) => currentTime >= seg.startTime && currentTime <= seg.endTime
  );

  // Trigger segment audio playback when entering segment timestamp
  useEffect(() => {
    if (!currentSegment) {
      if (activeDubbedAudioUrl) {
        setActiveDubbedAudioUrl(null);
      }
      return;
    }

    if (currentSegment.id !== lastTriggeredSegId && currentSegment.audioUrl && currentSegment.audioStatus === 'ready') {
      setLastTriggeredSegId(currentSegment.id);
      setActiveDubbedAudioUrl(currentSegment.audioUrl);

      if (audioRef.current && isPlaying) {
        audioRef.current.src = currentSegment.audioUrl;
        audioRef.current.currentTime = Math.max(0, currentTime - currentSegment.startTime);
        audioRef.current.play().catch((err) => console.log('Audio autoplay blocked', err));
      }
    }
  }, [currentSegment, currentTime, isPlaying, lastTriggeredSegId]);

  // Time update listener
  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration || 15);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    setCurrentTime(time);
    if (videoRef.current) {
      videoRef.current.currentTime = time;
    }
    setLastTriggeredSegId(null);
  };

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const jumpSeconds = (secs: number) => {
    if (videoRef.current) {
      const newTime = Math.max(0, Math.min(duration, videoRef.current.currentTime + secs));
      videoRef.current.currentTime = newTime;
      setCurrentTime(newTime);
      setLastTriggeredSegId(null);
    }
  };

  const handleFullscreen = () => {
    if (playerContainerRef.current) {
      if (!document.fullscreenElement) {
        playerContainerRef.current.requestFullscreen().catch((err) => console.error(err));
      } else {
        document.exitFullscreen().catch((err) => console.error(err));
      }
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
      {/* Video Canvas Container */}
      <div
        ref={playerContainerRef}
        className="relative bg-slate-950 aspect-video flex items-center justify-center overflow-hidden group rounded-t-xl"
      >
        <video
          ref={videoRef}
          src={videoUrl}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={() => {
            setIsPlaying(false);
            if (audioRef.current) audioRef.current.pause();
          }}
          onClick={togglePlay}
          className="w-full h-full object-contain cursor-pointer"
          playsInline
        />

        {/* Hidden Synchronized Audio Track for Dubbing */}
        <audio ref={audioRef} className="hidden" />

        {/* Dual Subtitles Overlay */}
        {showSubtitles && currentSegment && (
          <div className="absolute bottom-12 inset-x-4 flex flex-col items-center justify-end pointer-events-none z-10 space-y-1">
            {/* Primary Subtitle (Target Lang e.g. Khmer) */}
            <div className="bg-slate-950/90 backdrop-blur-md px-4 py-1.5 rounded-lg border border-indigo-500/30 text-center max-w-2xl shadow-2xl">
              <p className="text-white font-bold text-sm sm:text-base md:text-lg tracking-wide leading-relaxed drop-shadow-md text-amber-300">
                {currentSegment.translatedText}
              </p>
            </div>

            {/* Secondary Subtitle (Original Chinese) */}
            {showSecondarySub && (
              <div className="bg-slate-900/80 backdrop-blur-sm px-3 py-0.5 rounded-md text-center max-w-xl">
                <p className="text-slate-300 font-medium text-xs sm:text-sm tracking-normal">
                  {currentSegment.originalText}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Play/Pause Overlay Indicator when paused */}
        {!isPlaying && (
          <button
            onClick={togglePlay}
            className="absolute inset-0 m-auto w-16 h-16 rounded-full bg-indigo-600/90 hover:bg-indigo-600 text-white flex items-center justify-center transition-all transform scale-95 hover:scale-105 shadow-2xl backdrop-blur-sm"
          >
            <Play className="w-8 h-8 fill-current ml-1" />
          </button>
        )}

        {/* Active Tone Badge overlay on top left */}
        {currentSegment && (
          <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-md px-3 py-1 rounded-full border border-slate-700/80 flex items-center space-x-1.5 text-xs text-slate-200">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-semibold text-slate-300">{currentSegment.speakerName}:</span>
            <span className="text-indigo-300 font-medium">{currentSegment.detectedTone}</span>
          </div>
        )}
      </div>

      {/* Segment Timeline Bar */}
      <div className="bg-slate-900 px-4 py-2 text-white">
        <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
          <span className="font-mono text-indigo-400 font-semibold">{formatTime(currentTime, true)}</span>
          <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Audio Tracks & Script Timeline</span>
          <span className="font-mono">{formatTime(duration)}</span>
        </div>

        {/* Visual Segment Timeline */}
        <div className="relative w-full h-7 bg-slate-800 rounded-md border border-slate-700 flex items-center overflow-hidden mb-1.5">
          {segments.map((seg) => {
            const startPct = duration > 0 ? (seg.startTime / duration) * 100 : 0;
            const widthPct = duration > 0 ? ((seg.endTime - seg.startTime) / duration) * 100 : 0;
            const isSegActive = currentSegment?.id === seg.id || activeSegmentId === seg.id;
            const isAudioReady = seg.audioStatus === 'ready';

            return (
              <button
                key={seg.id}
                onClick={() => {
                  if (videoRef.current) {
                    videoRef.current.currentTime = seg.startTime;
                    setCurrentTime(seg.startTime);
                    onSelectSegment(seg.id);
                  }
                }}
                title={`[${formatTime(seg.startTime)} - ${formatTime(seg.endTime)}] ${seg.originalText}`}
                style={{ left: `${startPct}%`, width: `${widthPct}%` }}
                className={`absolute top-0.5 bottom-0.5 rounded px-1 flex items-center justify-between text-[10px] font-medium transition-all border ${
                  isSegActive
                    ? 'bg-indigo-600 text-white border-indigo-400 z-10 shadow'
                    : isAudioReady
                    ? 'bg-emerald-950 text-emerald-300 border-emerald-600/50'
                    : 'bg-slate-700 text-slate-300 border-slate-600 hover:bg-slate-600'
                }`}
              >
                <span className="truncate">{seg.speakerName}</span>
                {isAudioReady && <Sparkles className="w-2.5 h-2.5 text-emerald-400 ml-0.5 shrink-0" />}
              </button>
            );
          })}

          {/* Current Playhead Indicator */}
          <div
            style={{ left: `${duration > 0 ? (currentTime / duration) * 100 : 0}%` }}
            className="absolute top-0 bottom-0 w-0.5 bg-amber-400 shadow-glow pointer-events-none z-20"
          >
            <div className="w-2 h-2 -ml-[3px] -mt-1 bg-amber-400 rounded-full" />
          </div>
        </div>

        {/* Seek Scrubber Slider */}
        <input
          type="range"
          min={0}
          max={duration || 100}
          step={0.05}
          value={currentTime}
          onChange={handleSeek}
          className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
        />
      </div>

      {/* Main Control Toolbar */}
      <div className="p-2.5 bg-white flex flex-wrap items-center justify-between gap-2 border-t border-slate-200">
        {/* Left Controls */}
        <div className="flex items-center space-x-1.5">
          <button
            onClick={togglePlay}
            className="p-1.5 rounded-md bg-indigo-600 hover:bg-indigo-700 text-white transition shadow-sm"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
          </button>

          <button
            onClick={() => jumpSeconds(-5)}
            className="p-1.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
            title="Rewind 5s"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            onClick={() => jumpSeconds(5)}
            className="p-1.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
            title="Forward 5s"
          >
            <FastForward className="w-4 h-4" />
          </button>

          {/* Subtitle Toggles */}
          <button
            onClick={() => setShowSubtitles(!showSubtitles)}
            className={`p-1.5 rounded-md text-xs font-semibold flex items-center space-x-1 border transition ${
              showSubtitles
                ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                : 'bg-slate-100 border-slate-200 text-slate-600'
            }`}
          >
            <Languages className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Subtitles</span>
          </button>

          {/* Mixer Toggle */}
          <button
            onClick={() => setShowMixer(!showMixer)}
            className={`p-1.5 rounded-md text-xs font-medium flex items-center space-x-1 border transition ${
              showMixer
                ? 'bg-purple-50 border-purple-200 text-purple-700'
                : 'bg-slate-100 border-slate-200 text-slate-600'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Audio Mixer</span>
          </button>
        </div>

        {/* Right Controls */}
        <div className="flex items-center space-x-2">
          <select
            value={playbackSpeed}
            onChange={(e) => setPlaybackSpeed(parseFloat(e.target.value))}
            className="bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-md px-2 py-1 font-medium outline-none focus:border-indigo-500"
          >
            <option value={0.75}>0.75x</option>
            <option value={1.0}>1.0x</option>
            <option value={1.25}>1.25x</option>
            <option value={1.5}>1.5x</option>
          </select>

          <button
            onClick={handleFullscreen}
            className="p-1.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
            title="Fullscreen"
          >
            <Maximize className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Expanded Audio Mixer Panel */}
      {showMixer && (
        <div className="p-4 bg-slate-50 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          {/* Original Video Track Volume */}
          <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-slate-700 font-semibold flex items-center space-x-1.5">
                <Volume2 className="w-3.5 h-3.5 text-blue-600" />
                <span>Original Video Audio</span>
              </span>
              <span className="font-mono text-blue-600 font-bold">{Math.round(originalVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={originalVolume}
              onChange={(e) => setOriginalVolume(parseFloat(e.target.value))}
              className="w-full accent-blue-600"
            />
          </div>

          {/* AI Dubbed Track Volume */}
          <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-slate-700 font-semibold flex items-center space-x-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                <span>AI Dubbed Speech ({targetLang})</span>
              </span>
              <span className="font-mono text-indigo-600 font-bold">{Math.round(dubbedVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={dubbedVolume}
              onChange={(e) => setDubbedVolume(parseFloat(e.target.value))}
              className="w-full accent-indigo-600"
            />
          </div>

          {/* Auto Voice Ducking */}
          <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-slate-800 font-semibold block">Automatic Audio Ducking</span>
                <p className="text-[10px] text-slate-500">Auto-dim original audio when AI voice speaks</p>
              </div>
              <input
                type="checkbox"
                checked={duckOriginal}
                onChange={(e) => setDuckOriginal(e.target.checked)}
                className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
