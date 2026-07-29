/**
 * Convert raw 16-bit PCM buffer into a playable WAV Data URI
 */


/**
 * Format seconds into mm:ss or mm:ss.ms
 */
export function formatTime(seconds: number, includeMs = false): string {
  if (isNaN(seconds) || seconds < 0) return '00:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const ms = Math.floor((seconds % 1) * 10);

  const formattedMins = String(mins).padStart(2, '0');
  const formattedSecs = String(secs).padStart(2, '0');

  if (includeMs) {
    return `${formattedMins}:${formattedSecs}.${ms}`;
  }
  return `${formattedMins}:${formattedSecs}`;
}

/**
 * Generate a 100% offline playable WAV Data URI audio track for speech dubbing
 */


let currentAudio: HTMLAudioElement | null = null;

/**
 * Speech synthesis using Google Translate TTS (best quality) with browser Web Speech API fallback
 */
export function speakWebSpeech(text: string, lang = 'km-KH', rate = 1.0): Promise<void> {
  return new Promise((resolve) => {
    // Stop any currently playing audio
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    // Map display names to ISO codes for Google TTS
    let targetLang = 'en';
    const langLower = lang.toLowerCase();
    if (langLower.includes('khmer') || langLower.includes('km')) {
      targetLang = 'km';
    } else if (langLower.includes('chinese') || langLower.includes('zh')) {
      targetLang = 'zh-CN';
    } else {
      targetLang = lang.split('-')[0].trim();
    }

    const url = `/api/google-tts?lang=${targetLang}&text=${encodeURIComponent(text)}`;
    
    const fallbackToWebSpeech = () => {
      if (!('speechSynthesis' in window)) {
        resolve();
        return;
      }
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      utterance.rate = rate;
      const voices = window.speechSynthesis.getVoices();
      let matchedVoice = voices.find((v) => v.lang.startsWith(targetLang));
      if (matchedVoice) {
        utterance.voice = matchedVoice;
      } else if (voices.length > 0) {
        matchedVoice = voices.find((v) => v.default) || voices[0];
        utterance.voice = matchedVoice;
        utterance.lang = matchedVoice.lang;
      }
      utterance.onend = () => resolve();
      utterance.onerror = () => resolve();
      window.speechSynthesis.speak(utterance);
    };

    currentAudio = new Audio(url);
    currentAudio.playbackRate = rate;
    currentAudio.onended = () => resolve();
    currentAudio.onerror = () => {
      console.warn('Backend proxy failed, falling back to Web Speech');
      fallbackToWebSpeech();
    };
    currentAudio.play().catch((err) => {
      console.warn('Audio play blocked:', err);
      fallbackToWebSpeech();
    });
  });
}
