export type EmotionTone = 'cheerful' | 'dramatic' | 'calm' | 'urgent' | 'authoritative' | 'friendly' | 'whisper' | 'neutral';

export interface DubbingSegment {
  id: string;
  startTime: number; // in seconds
  endTime: number; // in seconds
  speakerId: string;
  speakerName: string;
  originalText: string;
  translatedText: string;
  detectedTone: string;
  emotionTag: EmotionTone;
  audioUrl?: string; // WAV base64 / blob URL
  audioStatus: 'idle' | 'generating' | 'ready' | 'error';
  speechRate: number; // 0.8 to 1.5
  pitch: number; // -5 to 5
}

export interface VoicePersona {
  id: string;
  name: string;
  gender: 'female' | 'male';
  voiceName: 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr';
  description: string;
  toneCapabilities: string[];
}

export interface DubbingProject {
  id: string;
  title: string;
  sourceLanguage: string; // e.g. "Chinese (Mandarin)"
  targetLanguage: string; // e.g. "Khmer (ភាសាខ្មែរ)"
  videoUrl: string;
  videoDuration: number;
  createdAt: string;
  status: 'idle' | 'uploading' | 'transcribing' | 'translating' | 'dubbing' | 'ready' | 'error';
  statusMessage?: string;
  segments: DubbingSegment[];
  selectedVoice: VoicePersona;
  originalAudioVolume: number; // 0 to 1
  dubbedAudioVolume: number; // 0 to 1
  globalToneStyle: string; // e.g., "Natural Conversational with preserved original emotion"
  duckOriginalAudio: boolean;
}

export interface PresetVideo {
  id: string;
  title: string;
  description: string;
  category: string;
  sourceLanguage: string;
  targetLanguage: string;
  videoUrl: string;
  duration: number;
  thumbnail: string;
  sampleSegments: DubbingSegment[];
}
