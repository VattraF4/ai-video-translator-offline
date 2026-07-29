import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Modality, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Body parser with elevated limit for base64 audio/video data
  app.use(express.json({ limit: '100mb' }));
  app.use(express.urlencoded({ limit: '100mb', extended: true }));

  // Initialize Gemini Client
  const getGeminiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn('GEMINI_API_KEY environment variable is missing.');
    }
    return new GoogleGenAI({
      apiKey: apiKey || '',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  };

  // Health check endpoint
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      hasApiKey: !!process.env.GEMINI_API_KEY,
      timestamp: new Date().toISOString(),
    });
  });

  /**
   * API Endpoint: Transcribe & Translate Video Script with Tone Preservation
   */
  app.post('/api/transcribe-translate', async (req, res) => {
    try {
      const {
        videoBase64,
        videoMimeType = 'video/mp4',
        audioBase64,
        audioMimeType = 'audio/mp3',
        sourceLanguage = 'Chinese (Mandarin)',
        targetLanguage = 'Khmer (ភាសាខ្មែរ)',
        videoDuration = 15,
        customPrompt = '',
      } = req.body;

      const ai = getGeminiClient();

      const promptText = `
You are an expert film dubbing director, translator, and audio transcriptionist specializing in Asian languages.
Your task is to analyze the provided video/audio input or prompt, transcribe the speech in ${sourceLanguage}, and translate it into ${targetLanguage}.

CRITICAL REQUIREMENTS:
1. **Preserve Original Tone & Emotion**: For every segment, analyze the speaker's vocal tone, energy, emotion (e.g. enthusiastic, calm, dramatic, formal, urgent, cheerful, neutral), and specify a detectedTone description and emotionTag.
2. **Timing Alignment**: Break down the transcript into natural timestamped segments with startTime and endTime in seconds (within 0 to ${videoDuration}s).
3. **Flawless Khmer Translation**: Translate the text into natural, idiomatic, and expressive ${targetLanguage}. Ensure the translation length matches the timing window for natural dubbing speed.
4. **Speaker Tagging**: Identify speaker names or roles (e.g., "Presenter", "Speaker 1", "Host").

Output JSON matching this exact structure:
{
  "sourceLanguage": "${sourceLanguage}",
  "targetLanguage": "${targetLanguage}",
  "title": "Extracted Video Script",
  "summary": "Brief summary of video content",
  "segments": [
    {
      "id": "seg-1",
      "startTime": 0.0,
      "endTime": 3.5,
      "speakerId": "spk-1",
      "speakerName": "Main Speaker",
      "originalText": "Original line in ${sourceLanguage}",
      "translatedText": "Accurate translated line in ${targetLanguage}",
      "detectedTone": "Vocal tone description e.g. Enthusiastic & Energetic",
      "emotionTag": "cheerful", // choose one: cheerful, dramatic, calm, urgent, authoritative, friendly, whisper, neutral
      "speechRate": 1.0,
      "pitch": 0
    }
  ]
}
${customPrompt ? `Additional User Request: ${customPrompt}` : ''}
`;

      const contents: any[] = [];

      if (videoBase64) {
        contents.push({
          inlineData: {
            mimeType: videoMimeType,
            data: videoBase64.replace(/^data:[^;]+;base64,/, ''),
          },
        });
      } else if (audioBase64) {
        contents.push({
          inlineData: {
            mimeType: audioMimeType,
            data: audioBase64.replace(/^data:[^;]+;base64,/, ''),
          },
        });
      }

      contents.push({ text: promptText });

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              sourceLanguage: { type: Type.STRING },
              targetLanguage: { type: Type.STRING },
              title: { type: Type.STRING },
              summary: { type: Type.STRING },
              segments: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    startTime: { type: Type.NUMBER },
                    endTime: { type: Type.NUMBER },
                    speakerId: { type: Type.STRING },
                    speakerName: { type: Type.STRING },
                    originalText: { type: Type.STRING },
                    translatedText: { type: Type.STRING },
                    detectedTone: { type: Type.STRING },
                    emotionTag: { type: Type.STRING },
                    speechRate: { type: Type.NUMBER },
                    pitch: { type: Type.NUMBER },
                  },
                  required: ['id', 'startTime', 'endTime', 'originalText', 'translatedText', 'detectedTone', 'emotionTag'],
                },
              },
            },
            required: ['segments', 'targetLanguage'],
          },
        },
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error('No text returned from Gemini API');
      }

      const parsedData = JSON.parse(responseText);
      res.json({ success: true, data: parsedData });
    } catch (error: any) {
      console.error('Error in /api/transcribe-translate:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to process video script',
      });
    }
  });

  /**
   * API Endpoint: AI Voice Dubbing TTS Generation using gemini-3.1-flash-tts-preview
   */
  app.post('/api/generate-tts', async (req, res) => {
    try {
      const {
        text,
        voiceName = 'Kore', // 'Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr'
        emotionTag = 'cheerful',
        detectedTone = 'Natural',
        targetLanguage = 'Khmer (ភាសាខ្មែរ)',
        customInstruction = '',
      } = req.body;

      if (!text) {
        return res.status(400).json({ success: false, error: 'Text is required' });
      }

      const ai = getGeminiClient();

      // Build expressive prompt with tone direction
      const tonePrompt = `In ${targetLanguage}, say with a ${emotionTag} and ${detectedTone} tone: "${text}"${
        customInstruction ? ` (${customInstruction})` : ''
      }`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-tts-preview',
        contents: [{ parts: [{ text: tonePrompt }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
        },
      });

      const base64Pcm = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

      if (!base64Pcm) {
        throw new Error('No audio data generated from Gemini TTS API');
      }

      res.json({
        success: true,
        base64Pcm,
        voiceName,
        sampleRate: 24000,
      });
    } catch (error: any) {
      console.error('Error in /api/generate-tts:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to generate TTS audio',
      });
    }
  });

  /**
   * API Endpoint: Proxy for Google Translate TTS
   * This bypasses browser CORS and referer blocks to fetch reliable Khmer audio without API keys.
   */
  app.get('/api/google-tts', async (req, res) => {
    try {
      const { text, lang = 'km' } = req.query;
      if (!text || typeof text !== 'string') {
        return res.status(400).send('Text is required');
      }

      const url = `https://translate.googleapis.com/translate_tts?ie=UTF-8&tl=${lang}&client=gtx&q=${encodeURIComponent(text)}`;
      
      const https = await import('https');
      https.get(url, (googleRes) => {
        if (googleRes.statusCode !== 200) {
          return res.status(googleRes.statusCode || 500).send('Failed to fetch from Google TTS');
        }
        res.setHeader('Content-Type', 'audio/mpeg');
        googleRes.pipe(res);
      }).on('error', (err) => {
        console.error('Google TTS Proxy Error:', err);
        res.status(500).send('Proxy error');
      });
    } catch (error) {
      console.error('Proxy exception:', error);
      res.status(500).send('Server error');
    }
  });

  /**
   * API Endpoint: Batch Proxy for Google Translate TTS
   * Accepts an array of texts, fetches them sequentially, and streams a single concatenated MP3.
   */
  app.post('/api/google-tts-batch', async (req, res) => {
    try {
      const { texts, lang = 'km' } = req.body;
      if (!Array.isArray(texts) || texts.length === 0) {
        return res.status(400).send('Array of texts is required');
      }

      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Content-Disposition', 'attachment; filename="full-script-audio.mp3"');

      const https = await import('https');
      
      for (const text of texts) {
        if (!text.trim()) continue;
        const url = `https://translate.googleapis.com/translate_tts?ie=UTF-8&tl=${lang}&client=gtx&q=${encodeURIComponent(text)}`;
        
        await new Promise<void>((resolve, reject) => {
          https.get(url, (googleRes) => {
            if (googleRes.statusCode !== 200) {
              reject(new Error(`Failed to fetch part: ${googleRes.statusCode}`));
              return;
            }
            googleRes.on('data', (chunk) => res.write(chunk));
            googleRes.on('end', () => resolve());
            googleRes.on('error', reject);
          }).on('error', reject);
        });
      }
      res.end();
    } catch (error) {
      console.error('Batch TTS error:', error);
      if (!res.headersSent) {
        res.status(500).send('Server error');
      } else {
        res.end();
      }
    }
  });

  // Vite Middleware for development mode
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
