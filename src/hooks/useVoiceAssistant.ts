import { useCallback, useEffect, useRef, useState } from 'react';
import { CONTENT_BY_LANG, type MaleVoice, type SupportedLang } from '../data/profileData';

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  language: SupportedLang;
}

const BAR_COUNT = 24;
const IDLE_BARS = Array.from({ length: BAR_COUNT }, (_, idx) => {
  const center = (BAR_COUNT - 1) / 2;
  const dist = Math.abs(idx - center) / center;
  return Number((0.18 + (1 - dist) * 0.16).toFixed(2));
});

function base64ToBlob(base64: string, mimeType: string): Blob {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType });
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Failed to read recorded audio.'));
    reader.readAsDataURL(blob);
  });
}

async function parseJsonResponse<T>(res: Response): Promise<T> {
  const raw = await res.text();
  try {
    return JSON.parse(raw) as T;
  } catch {
    throw new Error(
      res.ok
        ? 'Invalid JSON response from server.'
        : `Server error (${res.status}). Check that API routes and GEMINI_API_KEY are configured.`,
    );
  }
}

export function useVoiceAssistant() {
  const [language, setLanguage] = useState<SupportedLang>('fr');
  const [voiceName, setVoiceName] = useState<MaleVoice>('Charon');
  const [autoSpeak, setAutoSpeak] = useState<boolean>(true);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: CONTENT_BY_LANG.fr.studio.welcomeMessage,
      language: 'fr',
    },
  ]);

  const [isGeneratingText, setIsGeneratingText] = useState(false);
  const [isSynthesizingAudio, setIsSynthesizingAudio] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [activeAudioId, setActiveAudioId] = useState<string | null>(null);
  const [playbackProgress, setPlaybackProgress] = useState(0);
  const [audioLevels, setAudioLevels] = useState<number[]>(IDLE_BARS);

  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCacheRef = useRef<Map<string, string>>(new Map());
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const recordedChunksRef = useRef<BlobPart[]>([]);

  const stopMeterLoop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setAudioLevels(IDLE_BARS);
  }, []);

  const startMeterLoop = useCallback(() => {
    const analyser = analyserRef.current;
    if (!analyser) {
      return;
    }
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const tick = () => {
      if (!audioRef.current || audioRef.current.paused || audioRef.current.ended) {
        stopMeterLoop();
        return;
      }
      analyser.getByteFrequencyData(dataArray);
      const step = Math.max(1, Math.floor(bufferLength / BAR_COUNT));
      const nextBars: number[] = [];
      for (let i = 0; i < BAR_COUNT; i++) {
        let sum = 0;
        for (let j = 0; j < step; j++) {
          sum += dataArray[Math.min(bufferLength - 1, i * step + j)];
        }
        const normalized = sum / (step * 255);
        nextBars.push(Math.max(0.16, Math.min(1, 0.16 + normalized * 1.15)));
      }
      setAudioLevels(nextBars);
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [stopMeterLoop]);

  const stopAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    stopMeterLoop();
    setIsPlaying(false);
    setIsPaused(false);
    setPlaybackProgress(0);
    setActiveAudioId(null);
  }, [stopMeterLoop]);

  useEffect(() => {
    return () => {
      stopAudio();
      audioCacheRef.current.forEach((url) => URL.revokeObjectURL(url));
      audioCacheRef.current.clear();
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, [stopAudio]);

  const changeLanguage = useCallback(
    (nextLang: SupportedLang) => {
      setLanguage(nextLang);
      setMessages((prev) => {
        if (prev.length === 1 && prev[0].id === 'welcome') {
          return [
            {
              id: 'welcome',
              role: 'model',
              text: CONTENT_BY_LANG[nextLang].studio.welcomeMessage,
              language: nextLang,
            },
          ];
        }
        return prev;
      });
    },
    [],
  );

  const playBlobUrl = useCallback(
    async (url: string, itemId: string) => {
      if (!audioRef.current) {
        audioRef.current = new Audio();
      }
      const audio = audioRef.current;
      audio.pause();
      audio.src = url;
      audio.currentTime = 0;

      if (!audioCtxRef.current) {
        const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (Ctx) {
          audioCtxRef.current = new Ctx();
          analyserRef.current = audioCtxRef.current.createAnalyser();
          analyserRef.current.fftSize = 128;
          const source = audioCtxRef.current.createMediaElementSource(audio);
          source.connect(analyserRef.current);
          analyserRef.current.connect(audioCtxRef.current.destination);
        }
      }

      if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
        await audioCtxRef.current.resume().catch(() => {});
      }

      audio.ontimeupdate = () => {
        if (audio.duration > 0) {
          setPlaybackProgress(audio.currentTime / audio.duration);
        }
      };

      audio.onended = () => {
        stopMeterLoop();
        setIsPlaying(false);
        setIsPaused(false);
        setPlaybackProgress(0);
        setActiveAudioId(null);
      };

      audio.onerror = () => {
        stopMeterLoop();
        setIsPlaying(false);
        setIsPaused(false);
        setActiveAudioId(null);
        setError('Unable to play generated WAV audio.');
      };

      setActiveAudioId(itemId);
      setIsPaused(false);
      setIsPlaying(true);
      await audio.play();
      startMeterLoop();
    },
    [startMeterLoop, stopMeterLoop],
  );

  const speakText = useCallback(
    async (
      text: string,
      itemId: string,
      langOverride?: SupportedLang,
      expressiveness: 'standard' | 'expressive' = 'standard',
    ) => {
      const targetLang = langOverride ?? language;
      const cacheKey = `${itemId}:${targetLang}:${voiceName}:${expressiveness}:${text.slice(0, 60)}`;
      setError(null);

      try {
        const cachedUrl = audioCacheRef.current.get(cacheKey);
        if (cachedUrl) {
          await playBlobUrl(cachedUrl, itemId);
          return;
        }

        setIsSynthesizingAudio(true);
        const res = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text,
            language: targetLang,
            voiceName,
            expressiveness,
          }),
        });

        const data = await parseJsonResponse<{
          audioBase64?: string;
          mimeType?: string;
          error?: string;
        }>(res);

        if (!res.ok || !data.audioBase64) {
          throw new Error(data.error || 'Speech generation failed.');
        }

        const wavBlob = base64ToBlob(data.audioBase64, data.mimeType || 'audio/wav');
        const url = URL.createObjectURL(wavBlob);
        audioCacheRef.current.set(cacheKey, url);
        setIsSynthesizingAudio(false);
        await playBlobUrl(url, itemId);
      } catch (err) {
        setIsSynthesizingAudio(false);
        setIsPlaying(false);
        setActiveAudioId(null);
        setError(err instanceof Error ? err.message : 'Unable to generate speech.');
      }
    },
    [language, playBlobUrl, voiceName],
  );

  const togglePlayPause = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || !activeAudioId) return;

    if (audio.paused) {
      if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
        await audioCtxRef.current.resume().catch(() => {});
      }
      await audio.play();
      setIsPlaying(true);
      setIsPaused(false);
      startMeterLoop();
    } else {
      audio.pause();
      stopMeterLoop();
      setIsPlaying(false);
      setIsPaused(true);
    }
  }, [activeAudioId, startMeterLoop, stopMeterLoop]);

  const sendMessage = useCallback(
    async (rawText: string, langOverride?: SupportedLang) => {
      const trimmed = rawText.trim();
      if (!trimmed || isGeneratingText) return;

      const targetLang = langOverride ?? language;
      setError(null);
      stopAudio();

      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        text: trimmed,
        language: targetLang,
      };

      const historyPayload = messages
        .filter((m) => m.id !== 'welcome')
        .map((m) => ({ role: m.role, text: m.text }));

      setMessages((prev) => [...prev, userMsg]);
      setIsGeneratingText(true);

      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: trimmed,
            language: targetLang,
            history: historyPayload,
          }),
        });

        const data = await parseJsonResponse<{ reply?: string; error?: string }>(res);
        if (!res.ok || !data.reply) {
          throw new Error(data.error || 'Assistant failed to respond.');
        }

        const assistantMsg: ChatMessage = {
          id: `m-${Date.now()}`,
          role: 'model',
          text: data.reply,
          language: targetLang,
        };

        setMessages((prev) => [...prev, assistantMsg]);
        setIsGeneratingText(false);

        if (autoSpeak) {
          await speakText(data.reply, assistantMsg.id, targetLang, 'standard');
        }
      } catch (err) {
        setIsGeneratingText(false);
        setError(err instanceof Error ? err.message : 'Unable to reach assistant.');
      }
    },
    [autoSpeak, isGeneratingText, language, messages, speakText, stopAudio],
  );

  const stopRecording = useCallback(() => {
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      recorder.stop();
    }
    setIsRecording(false);
  }, []);

  const startRecording = useCallback(async () => {
    if (isRecording) {
      stopRecording();
      return;
    }

    setError(null);
    stopAudio();

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError('Microphone recording is not supported in this browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      recordedChunksRef.current = [];

      const mimeType = MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : MediaRecorder.isTypeSupported('audio/mp4')
          ? 'audio/mp4'
          : '';

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        mediaStreamRef.current = null;

        const audioBlob = new Blob(recordedChunksRef.current, {
          type: recorder.mimeType || 'audio/webm',
        });

        if (audioBlob.size < 400) {
          return;
        }

        setIsTranscribing(true);
        try {
          const audioBase64 = await blobToBase64(audioBlob);
          const res = await fetch('/api/transcribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              audioBase64,
              mimeType: recorder.mimeType || 'audio/webm',
              preferredLanguage: language,
            }),
          });

          const data = await parseJsonResponse<{ transcript?: string; error?: string }>(res);
          if (!res.ok) {
            throw new Error(data.error || 'Transcription failed.');
          }
          setIsTranscribing(false);

          if (data.transcript && data.transcript.trim()) {
            await sendMessage(data.transcript.trim());
          }
        } catch (err) {
          setIsTranscribing(false);
          setError(err instanceof Error ? err.message : 'Unable to transcribe audio.');
        }
      };

      recorder.start();
      setIsRecording(true);
    } catch (err) {
      setIsRecording(false);
      setError(
        err instanceof Error
          ? err.message
          : 'Microphone access was denied. Please allow microphone permissions.',
      );
    }
  }, [isRecording, language, sendMessage, stopAudio, stopRecording]);

  const resetConversation = useCallback(() => {
    stopAudio();
    setError(null);
    setMessages([
      {
        id: 'welcome',
        role: 'model',
        text: CONTENT_BY_LANG[language].studio.welcomeMessage,
        language,
      },
    ]);
  }, [language, stopAudio]);

  return {
    language,
    changeLanguage,
    voiceName,
    setVoiceName,
    autoSpeak,
    setAutoSpeak,
    messages,
    isGeneratingText,
    isSynthesizingAudio,
    isPlaying,
    isPaused,
    activeAudioId,
    playbackProgress,
    audioLevels,
    isRecording,
    isTranscribing,
    error,
    clearError: () => setError(null),
    sendMessage,
    speakText,
    togglePlayPause,
    stopAudio,
    startRecording,
    stopRecording,
    resetConversation,
  };
}
