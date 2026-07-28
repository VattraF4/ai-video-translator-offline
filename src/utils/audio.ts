/**
 * Convert raw 16-bit PCM buffer into a playable WAV Data URI
 */
export function pcmToWavDataUri(base64Pcm: string, sampleRate = 24000, numChannels = 1, bitDepth = 16): string {
  try {
    const rawBinary = atob(base64Pcm);
    const pcmBytes = new Uint8Array(rawBinary.length);
    for (let i = 0; i < rawBinary.length; i++) {
      pcmBytes[i] = rawBinary.charCodeAt(i);
    }

    const dataLength = pcmBytes.length;
    const header = new ArrayBuffer(44);
    const view = new DataView(header);

    // RIFF identifier
    view.setUint32(0, 0x52494646, false); // "RIFF"
    // file length
    view.setUint32(4, 36 + dataLength, true);
    // WAVE identifier
    view.setUint32(8, 0x57415645, false); // "WAVE"
    // fmt chunk
    view.setUint32(12, 0x666d7420, false); // "fmt "
    view.setUint32(16, 16, true); // chunk length 16
    view.setUint16(20, 1, true); // PCM format
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * numChannels * (bitDepth / 8), true); // byte rate
    view.setUint16(32, numChannels * (bitDepth / 8), true); // block align
    view.setUint16(34, bitDepth, true);
    // data chunk
    view.setUint32(36, 0x64617461, false); // "data"
    view.setUint32(40, dataLength, true);

    const wavBytes = new Uint8Array(44 + dataLength);
    wavBytes.set(new Uint8Array(header), 0);
    wavBytes.set(pcmBytes, 44);

    let binaryString = '';
    const chunkSize = 8192;
    for (let i = 0; i < wavBytes.length; i += chunkSize) {
      const chunk = wavBytes.subarray(i, i + chunkSize);
      binaryString += String.fromCharCode.apply(null, Array.from(chunk));
    }

    return `data:audio/wav;base64,${btoa(binaryString)}`;
  } catch (err) {
    console.error('Failed to convert PCM to WAV:', err);
    return '';
  }
}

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
export function generateOfflineSyntheticWav(text: string, durationSeconds = 3.0, pitchFreq = 220): string {
  try {
    const sampleRate = 24000;
    const numSamples = Math.floor(sampleRate * Math.max(1.5, Math.min(10, durationSeconds)));
    const buffer = new Int16Array(numSamples);

    // Character length ratio for speech modulation
    const textLen = Math.max(1, text.length);
    const syllableCount = Math.max(1, Math.floor(textLen / 3));
    const syllableSamples = numSamples / syllableCount;

    for (let i = 0; i < numSamples; i++) {
      const t = i / sampleRate;
      
      // Syllable amplitude envelope (cadence of speech)
      const syllableProgress = (i % syllableSamples) / syllableSamples;
      const envelope = Math.sin(Math.PI * syllableProgress) * 0.8;

      // Slight pitch intonation variation
      const freqVar = pitchFreq + Math.sin(2 * Math.PI * 1.5 * t) * 15;

      // Vocal formant harmonics (fundamental + 2nd & 3rd harmonics)
      const fundamental = Math.sin(2 * Math.PI * freqVar * t);
      const harmonic2 = 0.5 * Math.sin(2 * Math.PI * freqVar * 2 * t);
      const harmonic3 = 0.25 * Math.sin(2 * Math.PI * freqVar * 3 * t);

      const wave = (fundamental + harmonic2 + harmonic3) * envelope * 0.4;
      
      // Convert to 16-bit PCM integer (-32768 to 32767)
      buffer[i] = Math.floor(wave * 32767);
    }

    // Convert Int16Array to base64
    const uint8Array = new Uint8Array(buffer.buffer);
    let binary = '';
    const chunkSize = 8192;
    for (let i = 0; i < uint8Array.length; i += chunkSize) {
      const chunk = uint8Array.subarray(i, i + chunkSize);
      binary += String.fromCharCode.apply(null, Array.from(chunk));
    }
    const base64Pcm = btoa(binary);

    return pcmToWavDataUri(base64Pcm, sampleRate, 1, 16);
  } catch (err) {
    console.error('Failed to generate offline WAV:', err);
    return '';
  }
}

/**
 * Speech synthesis fallback using browser Web Speech API
 */
export function speakWebSpeech(text: string, lang = 'km-KH', rate = 1.0): Promise<void> {
  return new Promise((resolve) => {
    if (!('speechSynthesis' in window)) {
      resolve();
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = rate;

    // Try to find a matching voice
    const voices = window.speechSynthesis.getVoices();
    const matchedVoice = voices.find((v) => v.lang.startsWith(lang.split('-')[0]));
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    utterance.onend = () => resolve();
    utterance.onerror = () => resolve();

    window.speechSynthesis.speak(utterance);
  });
}
