import { useEffect, useRef, useState } from 'react';
import {
  AudioLines,
  Mic,
  Pause,
  PhoneOff,
  Play,
  RotateCcw,
  Send,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  CONTENT_BY_LANG,
  MALE_VOICE_OPTIONS,
  type MaleVoice,
  type SupportedLang,
} from '../data/profileData';
import type { ChatMessage } from '../hooks/useVoiceAssistant';

interface VoiceStudioProps {
  language: SupportedLang;
  voiceName: MaleVoice;
  onVoiceChange: (voice: MaleVoice) => void;
  autoSpeak: boolean;
  onToggleAutoSpeak: () => void;
  messages: ChatMessage[];
  isGeneratingText: boolean;
  isSynthesizingAudio: boolean;
  isPlaying: boolean;
  isPaused: boolean;
  activeAudioId: string | null;
  playbackProgress: number;
  audioLevels: number[];
  isRecording: boolean;
  isTranscribing: boolean;
  isConversationActive: boolean;
  isListeningInConversation: boolean;
  isUserSpeaking: boolean;
  micLevel: number;
  error: string | null;
  onClearError: () => void;
  onSendMessage: (text: string) => void;
  onSpeakText: (text: string, id: string, lang: SupportedLang) => void;
  onTogglePlayPause: () => void;
  onStopAudio: () => void;
  onToggleRecording: () => void;
  onStartConversation: () => void;
  onEndConversation: () => void;
  onCommitTurn: () => void;
  onInterruptAndListen: () => void;
  onReset: () => void;
  inputRef: React.RefObject<HTMLInputElement | null>;
}

export function VoiceStudio({
  language,
  voiceName,
  onVoiceChange,
  autoSpeak,
  onToggleAutoSpeak,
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
  onClearError,
  onSendMessage,
  onSpeakText,
  onTogglePlayPause,
  onStopAudio,
  onToggleRecording,
  onStartConversation,
  onEndConversation,
  onCommitTurn,
  onInterruptAndListen,
  onReset,
  inputRef,
}: VoiceStudioProps) {
  const [draft, setDraft] = useState('');
  const transcriptEndRef = useRef<HTMLDivElement | null>(null);
  const copy = CONTENT_BY_LANG[language].studio;

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages.length, isGeneratingText]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || isGeneratingText || isTranscribing) return;
    onSendMessage(draft);
    setDraft('');
  };

  const busy = isGeneratingText || isTranscribing;

  return (
    <section
      id="assistant"
      aria-label={copy.title}
      className="flex h-full flex-col justify-between rounded-xl border border-[#1C1B18]/12 bg-[#FCF9F2] p-5 sm:p-6"
    >
      {/* Top Studio Controls */}
      <div className="space-y-4 border-b border-[#1C1B18]/10 pb-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-medium tracking-tight text-[#1C1B18]">
              {copy.title}
            </h2>
            <p className="mt-0.5 text-xs text-[#5B564D]">{copy.subtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={isConversationActive ? onEndConversation : onStartConversation}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F] ${
                isConversationActive
                  ? 'bg-[#7F1D1D] text-[#FCF9F2] hover:opacity-90'
                  : 'bg-[#1E3A5F] text-[#FCF9F2] hover:opacity-90'
              }`}
            >
              {isConversationActive ? (
                <PhoneOff className="h-3.5 w-3.5" />
              ) : (
                <AudioLines className="h-3.5 w-3.5" />
              )}
              <span>
                {isConversationActive ? copy.endConversation : copy.startConversation}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleAutoSpeak}
              role="switch"
              aria-checked={autoSpeak}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F] ${
                autoSpeak
                  ? 'border-[#1E3A5F]/25 bg-[#1E3A5F]/8 text-[#1E3A5F]'
                  : 'border-[#1C1B18]/12 bg-transparent text-[#5B564D] hover:text-[#1C1B18]'
              }`}
            >
              {autoSpeak ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{copy.autoSpeakLabel}</span>
            </button>

            <button
              type="button"
              onClick={onReset}
              title={copy.resetChat}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#1C1B18]/12 px-2.5 py-1.5 text-xs font-medium text-[#5B564D] transition-colors hover:bg-[#EFE9DC]/60 hover:text-[#1C1B18] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Hands-Free Live Conversation Banner */}
        {isConversationActive && (
          <div className="rounded-lg border border-[#1E3A5F]/20 bg-[#EFE9DC]/65 px-3.5 py-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex-1 min-w-[180px]">
                <p className="text-xs font-medium text-[#1C1B18]">
                  {isTranscribing
                    ? copy.transcribing
                    : isGeneratingText
                      ? copy.thinking
                      : isSynthesizingAudio
                        ? copy.synthesizing
                        : isPlaying
                          ? copy.playingLabel
                          : isUserSpeaking
                            ? copy.speechDetected
                            : copy.listeningFree}
                </p>
                {isListeningInConversation && (
                  <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-[#1C1B18]/10">
                    <div
                      className="h-full w-full origin-left bg-[#1E3A5F] transition-transform duration-75"
                      style={{ transform: `scaleX(${Math.max(0.04, micLevel)})` }}
                    />
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {isListeningInConversation && isUserSpeaking && (
                  <button
                    type="button"
                    onClick={onCommitTurn}
                    className="rounded-md bg-[#1C1B18] px-2.5 py-1 text-xs font-medium text-[#FCF9F2] hover:opacity-90 whitespace-nowrap"
                  >
                    {copy.sendNow}
                  </button>
                )}
                {(isPlaying || isSynthesizingAudio) && (
                  <button
                    type="button"
                    onClick={onInterruptAndListen}
                    className="rounded-md border border-[#1C1B18]/20 bg-[#FCF9F2] px-2.5 py-1 text-xs font-medium text-[#1C1B18] hover:bg-[#EFE9DC] whitespace-nowrap"
                  >
                    {copy.interruptSpeak}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Male Voice Selector */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium text-[#5B564D]">{copy.voiceLabel}</span>
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#EFE9DC] p-1">
            {MALE_VOICE_OPTIONS.map((voice) => {
              const selected = voice.id === voiceName;
              return (
                <button
                  key={voice.id}
                  type="button"
                  onClick={() => onVoiceChange(voice.id)}
                  title={voice.descriptors[language]}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1E3A5F] ${
                    selected
                      ? 'bg-[#FCF9F2] text-[#1C1B18] shadow-xs'
                      : 'text-[#5B564D] hover:text-[#1C1B18]'
                  }`}
                >
                  {voice.labels[language]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Minimalist Acoustic Waveform & Audio Playback Bar */}
        <div className="rounded-lg border border-[#1C1B18]/8 bg-[#F7F3EB] px-3.5 py-2.5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={!activeAudioId && !isSynthesizingAudio}
              onClick={activeAudioId ? onTogglePlayPause : undefined}
              aria-label={isPlaying ? copy.pausedLabel : copy.playingLabel}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1E3A5F] text-[#FCF9F2] transition-opacity disabled:opacity-35 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F]"
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 translate-x-0.5" />}
            </button>

            <div className="flex flex-1 flex-col gap-1.5">
              <div
                className="flex h-7 items-center justify-between gap-[3px]"
                aria-hidden="true"
              >
                {audioLevels.map((level, index) => (
                  <span
                    key={index}
                    className="h-full w-1 origin-center rounded-full bg-[#1E3A5F] transition-transform duration-100"
                    style={{
                      transform: `scaleY(${level})`,
                      opacity: isPlaying ? 0.9 : 0.28,
                    }}
                  />
                ))}
              </div>
              <div className="h-[2px] w-full overflow-hidden rounded-full bg-[#1C1B18]/10">
                <div
                  className="h-full bg-[#1E3A5F] transition-[width] duration-150"
                  style={{ width: `${Math.round(playbackProgress * 100)}%` }}
                />
              </div>
            </div>

            {activeAudioId && (
              <button
                type="button"
                onClick={onStopAudio}
                aria-label="Stop"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#5B564D] hover:bg-[#EFE9DC] hover:text-[#1C1B18] focus-visible:outline-2 focus-visible:outline-[#1E3A5F]"
              >
                <Square className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {(isSynthesizingAudio || isPlaying || isPaused) && (
            <p className="mt-1.5 text-[11px] font-medium text-[#5B564D]">
              {isSynthesizingAudio
                ? copy.synthesizing
                : isPlaying
                  ? copy.playingLabel
                  : copy.pausedLabel}
            </p>
          )}
        </div>
      </div>

      {/* Transcript Stream */}
      <div className="my-4 max-h-[250px] min-h-[180px] flex-1 space-y-4 overflow-y-auto pr-1">
        {messages.map((msg) => {
          const isModel = msg.role === 'model';
          const isThisPlaying = activeAudioId === msg.id && isPlaying;
          return (
            <div
              key={msg.id}
              className={`border-b border-[#1C1B18]/8 pb-3.5 last:border-b-0 last:pb-0 ${
                isModel ? '' : 'pl-4'
              }`}
            >
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold tracking-wide text-[#1E3A5F]">
                  {isModel ? 'Mattéo · Assistant' : 'Vous'}
                </span>
                {isModel && (
                  <button
                    type="button"
                    onClick={() =>
                      isThisPlaying
                        ? onTogglePlayPause()
                        : onSpeakText(msg.text, msg.id, msg.language)
                    }
                    className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium text-[#5B564D] transition-colors hover:bg-[#EFE9DC] hover:text-[#1C1B18] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#1E3A5F]"
                  >
                    {isThisPlaying ? (
                      <Pause className="h-3 w-3" />
                    ) : (
                      <Volume2 className="h-3 w-3" />
                    )}
                    <span>{isThisPlaying ? copy.pausedLabel : copy.listenReply}</span>
                  </button>
                )}
              </div>
              <p
                className={`text-[14.5px] leading-relaxed ${
                  isModel ? 'text-[#1C1B18]' : 'text-[#5B564D]'
                }`}
              >
                {msg.text}
              </p>
            </div>
          );
        })}

        {(isGeneratingText || isTranscribing) && (
          <div className="pt-1 text-xs font-medium text-[#5B564D]">
            {isTranscribing ? copy.transcribing : copy.thinking}
          </div>
        )}
        <div ref={transcriptEndRef} />
      </div>

      {/* Quick Starters & Input */}
      <div className="space-y-3 border-t border-[#1C1B18]/10 pt-4">
        {error && (
          <div
            role="alert"
            className="flex items-center justify-between gap-2 rounded-lg border border-[#7F1D1D]/20 bg-[#FEF2F2] px-3 py-2 text-xs text-[#7F1D1D]"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={onClearError}
              className="font-semibold underline shrink-0"
            >
              OK
            </button>
          </div>
        )}

        <div className="flex flex-wrap gap-1.5">
          {copy.quickPrompts.map((qp) => (
            <button
              key={qp.label}
              type="button"
              disabled={busy}
              onClick={() => onSendMessage(qp.prompt)}
              className="rounded-lg border border-[#1C1B18]/12 bg-[#F7F3EB] px-2.5 py-1.5 text-xs font-medium text-[#1C1B18] transition-colors hover:bg-[#EFE9DC] disabled:opacity-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#1E3A5F]"
            >
              {qp.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleRecording}
            disabled={busy || isConversationActive}
            aria-label={isRecording ? copy.micStop : copy.micStart}
            className={`inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F] disabled:opacity-45 ${
              isRecording
                ? 'border-[#7F1D1D] bg-[#7F1D1D] text-[#FCF9F2]'
                : 'border-[#1C1B18]/15 bg-[#F7F3EB] text-[#1C1B18] hover:bg-[#EFE9DC]'
            }`}
          >
            {isRecording ? <Square className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
            <span>{isRecording ? copy.micStop : copy.micStart}</span>
          </button>

          <input
            ref={inputRef}
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={copy.inputPlaceholder}
            disabled={busy || isRecording}
            className="min-h-[42px] flex-1 rounded-lg border border-[#1C1B18]/15 bg-[#F7F3EB] px-3.5 py-2 text-sm text-[#1C1B18] placeholder:text-[#5B564D]/75 focus:border-[#1E3A5F] focus:outline-none"
          />

          <button
            type="submit"
            disabled={!draft.trim() || busy || isRecording}
            aria-label={copy.sendButton}
            className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-lg bg-[#1E3A5F] px-4 py-2 text-xs font-medium text-[#FCF9F2] transition-opacity hover:opacity-90 disabled:opacity-40 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F]"
          >
            <Send className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{copy.sendButton}</span>
          </button>
        </form>
      </div>
    </section>
  );
}
