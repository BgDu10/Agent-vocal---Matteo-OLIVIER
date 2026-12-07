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

  // Single push-to-talk dictation
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);

  // Hands-free continuous conversation mode
  const [isConversationActive, setIsConversationActive] = useState(false);
  const [isListeningInConversation, setIsListeningInConversation] = useState(false);
  const [isUserSpeaking, setIsUserSpeaking] = useState(false);
  const [micLevel, setMicLevel] = useState(0);

  const [error, setError] = useState<string | null>(null);

  // Refs for stable async access
  const languageRef = useRef(language);
  languageRef.current = language;
  const voiceNameRef = useRef(voiceName);
  voiceNameRef.current = voiceName;
  const autoSpeakRef = useRef(autoSpeak);
  autoSpeakRef.current = autoSpeak;
  const messagesRef = useRef(messages);
  messagesRef.current = messages;
  const isConversationActiveRef = useRef(isConversationActive);
  isConversationActiveRef.current = isConversationActive;

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCacheRef = useRef<Map<string, string>>(new Map());
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number | null>(null);

  // Push-to-talk refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const recordedChunksRef = useRef<BlobPart[]>([]);

  // Conversation VAD refs
  const convStreamRef = useRef<MediaStream | null>(null);
  const convAudioCtxRef = useRef<AudioContext | null>(null);
  const convAnalyserRef = useRef<AnalyserNode | null>(null);
  const convRecorderRef = useRef<MediaRecorder | null>(null);
  const convChunksRef = useRef<BlobPart[]>([]);
  const convVadRafRef = useRef<number | null>(null);
  const convStopReasonRef = useRef<'speech' | 'manual' | 'recycle' | 'abort'>('abort');
  const convResumeTimerRef = useRef<number | null>(null);

  const startTurnListeningRef = useRef<() => void>(() => {});

  const stopMeterLoop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setAudioLevels(IDLE_BARS);
  }, []);

  const startMeterLoop = useCallback(() => {
    const analyser = analyserRef.current;
    if (!analyser) return;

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
    if (convResumeTimerRef.current !== null) {
      window.clearTimeout(convResumeTimerRef.current);
      convResumeTimerRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    stopMeterLoop();
    setIsPlaying(false);
    setIsPaused(false);
    setPlaybackProgress(0);
    setActiveAudioId(null);
  }, [stopMeterLoop]);

  const stopConversationRecordingOnly = useCallback(() => {
    if (convVadRafRef.current !== null) {
      cancelAnimationFrame(convVadRafRef.current);
      convVadRafRef.current = null;
    }
    if (convRecorderRef.current && convRecorderRef.current.state !== 'inactive') {
      convStopReasonRef.current = 'abort';
      convRecorderRef.current.stop();
    }
    convRecorderRef.current = null;
    setIsListeningInConversation(false);
    setIsUserSpeaking(false);
    setMicLevel(0);
  }, []);

  const endConversation = useCallback(() => {
    isConversationActiveRef.current = false;
    setIsConversationActive(false);
    stopConversationRecordingOnly();
    stopAudio();

    if (convStreamRef.current) {
      convStreamRef.current.getTracks().forEach((track) => track.stop());
      convStreamRef.current = null;
    }
    if (convAudioCtxRef.current && convAudioCtxRef.current.state !== 'closed') {
      convAudioCtxRef.current.close().catch(() => {});
      convAudioCtxRef.current = null;
    }
    convAnalyserRef.current = null;
  }, [stopAudio, stopConversationRecordingOnly]);

  useEffect(() => {
    return () => {
      endConversation();
      audioCacheRef.current.forEach((url) => URL.revokeObjectURL(url));
      audioCacheRef.current.clear();
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, [endConversation]);

  const changeLanguage = useCallback((nextLang: SupportedLang) => {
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
  }, []);

  const playBlobUrl = useCallback(
    async (url: string, itemId: string, resumeConversationAfter = false) => {
      if (!audioRef.current) {
        audioRef.current = new Audio();
      }
      const audio = audioRef.current;
      audio.onended = null;
      audio.pause();
      audio.src = url;
      audio.currentTime = 0;

      if (!audioCtxRef.current) {
        const Ctx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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

        if (resumeConversationAfter && isConversationActiveRef.current) {
          convResumeTimerRef.current = window.setTimeout(() => {
            if (isConversationActiveRef.current) {
              startTurnListeningRef.current();
            }
          }, 260);
        }
      };

      audio.onerror = () => {
        stopMeterLoop();
        setIsPlaying(false);
        setIsPaused(false);
        setActiveAudioId(null);
        setError('Unable to play generated WAV audio.');
        if (resumeConversationAfter && isConversationActiveRef.current) {
          startTurnListeningRef.current();
        }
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
      resumeConversationAfter = false,
    ) => {
      const targetLang = langOverride ?? languageRef.current;
      const currentVoice = voiceNameRef.current;
      const cacheKey = `${itemId}:${targetLang}:${currentVoice}:${expressiveness}:${text.slice(0, 60)}`;
      setError(null);

      try {
        const cachedUrl = audioCacheRef.current.get(cacheKey);
        if (cachedUrl) {
          await playBlobUrl(cachedUrl, itemId, resumeConversationAfter);
          return;
        }

        setIsSynthesizingAudio(true);
        const res = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text,
            language: targetLang,
            voiceName: currentVoice,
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
        await playBlobUrl(url, itemId, resumeConversationAfter);
      } catch (err) {
        setIsSynthesizingAudio(false);
        setIsPlaying(false);
        setActiveAudioId(null);
        setError(err instanceof Error ? err.message : 'Unable to generate speech.');
        if (resumeConversationAfter && isConversationActiveRef.current) {
          convResumeTimerRef.current = window.setTimeout(() => {
            if (isConversationActiveRef.current) {
              startTurnListeningRef.current();
            }
          }, 500);
        }
      }
    },
    [playBlobUrl],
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
    async (rawText: string, langOverride?: SupportedLang, fromConversation = false) => {
      const trimmed = rawText.trim();
      if (!trimmed) return;

      const targetLang = langOverride ?? languageRef.current;
      setError(null);
      stopAudio();
      if (isConversationActiveRef.current && !fromConversation) {
        stopConversationRecordingOnly();
      }

      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        text: trimmed,
        language: targetLang,
      };

      const historyPayload = messagesRef.current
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

        const shouldSpeak = fromConversation || isConversationActiveRef.current || autoSpeakRef.current;
        if (shouldSpeak) {
          await speakText(
            data.reply,
            assistantMsg.id,
            targetLang,
            'standard',
            isConversationActiveRef.current,
          );
        }
      } catch (err) {
        setIsGeneratingText(false);
        setError(err instanceof Error ? err.message : 'Unable to reach assistant.');
        if (isConversationActiveRef.current) {
          convResumeTimerRef.current = window.setTimeout(() => {
            if (isConversationActiveRef.current) {
              startTurnListeningRef.current();
            }
          }, 800);
        }
      }
    },
    [speakText, stopAudio, stopConversationRecordingOnly],
  );

  // Hands-free VAD turn loop
  const startTurnListening = useCallback(() => {
    const stream = convStreamRef.current;
    const analyser = convAnalyserRef.current;
    if (!isConversationActiveRef.current || !stream || !analyser) return;

    if (convVadRafRef.current !== null) {
      cancelAnimationFrame(convVadRafRef.current);
      convVadRafRef.current = null;
    }

    const mimeType = MediaRecorder.isTypeSupported('audio/webm')
      ? 'audio/webm'
      : MediaRecorder.isTypeSupported('audio/mp4')
        ? 'audio/mp4'
        : '';

    const recorder = mimeType
      ? new MediaRecorder(stream, { mimeType })
      : new MediaRecorder(stream);

    convRecorderRef.current = recorder;
    convChunksRef.current = [];
    convStopReasonRef.current = 'speech';

    let hasDetectedSpeech = false;
    let consecutiveSpeechFrames = 0;
    let lastSpeechAt = 0;
    const turnStartedAt = performance.now();

    recorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) {
        convChunksRef.current.push(event.data);
      }
    };

    recorder.onstop = async () => {
      if (convVadRafRef.current !== null) {
        cancelAnimationFrame(convVadRafRef.current);
        convVadRafRef.current = null;
      }
      setIsListeningInConversation(false);
      setIsUserSpeaking(false);
      setMicLevel(0);

      const reason = convStopReasonRef.current;
      if (reason === 'abort' || !isConversationActiveRef.current) {
        return;
      }
      if (reason === 'recycle') {
        startTurnListeningRef.current();
        return;
      }

      const audioBlob = new Blob(convChunksRef.current, {
        type: recorder.mimeType || 'audio/webm',
      });
      if (audioBlob.size < 600) {
        if (isConversationActiveRef.current) startTurnListeningRef.current();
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
            preferredLanguage: languageRef.current,
          }),
        });

        const data = await parseJsonResponse<{ transcript?: string; error?: string }>(res);
        setIsTranscribing(false);

        if (!res.ok) {
          throw new Error(data.error || 'Transcription failed.');
        }

        const cleanTranscript = (data.transcript ?? '').trim();
        if (cleanTranscript.length >= 2) {
          await sendMessage(cleanTranscript, undefined, true);
        } else if (isConversationActiveRef.current) {
          startTurnListeningRef.current();
        }
      } catch (err) {
        setIsTranscribing(false);
        setError(err instanceof Error ? err.message : 'Unable to transcribe audio.');
        if (isConversationActiveRef.current) {
          convResumeTimerRef.current = window.setTimeout(() => {
            if (isConversationActiveRef.current) {
              startTurnListeningRef.current();
            }
          }, 800);
        }
      }
    };

    recorder.start();
    setIsListeningInConversation(true);
    setIsUserSpeaking(false);

    const timeData = new Uint8Array(analyser.fftSize);
    const monitorVad = () => {
      if (!isConversationActiveRef.current || convRecorderRef.current !== recorder) {
        return;
      }
      analyser.getByteTimeDomainData(timeData);
      let sumSquares = 0;
      for (let i = 0; i < timeData.length; i++) {
        const normalized = (timeData[i] - 128) / 128;
        sumSquares += normalized * normalized;
      }
      const rms = Math.sqrt(sumSquares / timeData.length);
      setMicLevel(Math.min(1, rms * 6.5));

      const now = performance.now();
      if (rms > 0.026) {
        consecutiveSpeechFrames += 1;
        if (consecutiveSpeechFrames >= 4) {
          if (!hasDetectedSpeech) {
            hasDetectedSpeech = true;
            setIsUserSpeaking(true);
          }
          lastSpeechAt = now;
        }
      } else {
        consecutiveSpeechFrames = 0;
      }

      if (hasDetectedSpeech && now - lastSpeechAt > 1150) {
        convStopReasonRef.current = 'speech';
        if (recorder.state !== 'inactive') recorder.stop();
        return;
      }

      if (!hasDetectedSpeech && now - turnStartedAt > 12000) {
        convStopReasonRef.current = 'recycle';
        if (recorder.state !== 'inactive') recorder.stop();
        return;
      }

      convVadRafRef.current = requestAnimationFrame(monitorVad);
    };

    convVadRafRef.current = requestAnimationFrame(monitorVad);
  }, [sendMessage]);

  startTurnListeningRef.current = startTurnListening;

  const startConversation = useCallback(async () => {
    if (isConversationActiveRef.current) {
      endConversation();
      return;
    }

    setError(null);
    stopAudio();

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError('Microphone conversation is not supported in this browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      convStreamRef.current = stream;

      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new Ctx();
      if (ctx.state === 'suspended') {
        await ctx.resume().catch(() => {});
      }
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      source.connect(analyser);

      convAudioCtxRef.current = ctx;
      convAnalyserRef.current = analyser;

      isConversationActiveRef.current = true;
      setIsConversationActive(true);
      startTurnListening();
    } catch (err) {
      endConversation();
      setError(
        err instanceof Error
          ? err.message
          : 'Microphone access was denied. Please allow microphone permissions.',
      );
    }
  }, [endConversation, startTurnListening, stopAudio]);

  const commitCurrentTurn = useCallback(() => {
    const recorder = convRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      convStopReasonRef.current = 'manual';
      recorder.stop();
    }
  }, []);

  const interruptAndListen = useCallback(() => {
    if (!isConversationActiveRef.current) return;
    stopAudio();
    startTurnListening();
  }, [startTurnListening, stopAudio]);

  // Single push-to-talk recording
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
    if (isConversationActiveRef.current) {
      endConversation();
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
              preferredLanguage: languageRef.current,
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
  }, [endConversation, isRecording, sendMessage, stopAudio, stopRecording]);

  const resetConversation = useCallback(() => {
    endConversation();
    setError(null);
    setMessages([
      {
        id: 'welcome',
        role: 'model',
        text: CONTENT_BY_LANG[languageRef.current].studio.welcomeMessage,
        language: languageRef.current,
      },
    ]);
  }, [endConversation]);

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
    isConversationActive,
    isListeningInConversation,
    isUserSpeaking,
    micLevel,
    error,
    clearError: () => setError(null),
    sendMessage,
    speakText,
    togglePlayPause,
    stopAudio,
    startRecording,
    stopRecording,
    startConversation,
    endConversation,
    commitCurrentTurn,
    interruptAndListen,
    resetConversation,
  };
}
