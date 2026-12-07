import { useRef, useState } from 'react';
import { ArrowUpRight, Download, FileText, Pause, Volume2 } from 'lucide-react';
import { CvPreviewModal } from './components/CvPreviewModal';
import { VoiceStudio } from './components/VoiceStudio';
import {
  CONTENT_BY_LANG,
  CV_PDF_URL,
  EDUCATION,
  EXPERIENCES,
  LANGUAGE_OPTIONS,
} from './data/profileData';
import { useVoiceAssistant } from './hooks/useVoiceAssistant';

export default function App() {
  const {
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
    clearError,
    sendMessage,
    speakText,
    togglePlayPause,
    stopAudio,
    startRecording,
    startConversation,
    endConversation,
    commitCurrentTurn,
    interruptAndListen,
    resetConversation,
  } = useVoiceAssistant();

  const [isCvModalOpen, setIsCvModalOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const copy = CONTENT_BY_LANG[language];

  const handleStartHeroDiscussion = () => {
    inputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    if (isConversationActive) {
      endConversation();
    } else {
      startConversation();
    }
  };

  const handleSpeakIntro = () => {
    if (activeAudioId === 'hero-intro' && isPlaying) {
      togglePlayPause();
    } else {
      speakText(copy.hero.introSpeechText, 'hero-intro', language, 'expressive');
    }
  };

  return (
    <div id="top" className="min-h-screen bg-[#F7F3EB] text-[#1C1B18]">
      {/* 3-Zone Top Bar Contract */}
      <header className="border-b border-[#1C1B18]/10 bg-[#F7F3EB]/95">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4 sm:px-8">
          <a
            href="#top"
            className="font-display text-2xl font-medium tracking-tight text-[#1C1B18] whitespace-nowrap shrink-0"
          >
            Mattéo Olivier
          </a>

          <nav
            aria-label="Navigation principale"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5B564D]"
          >
            <a
              href="#assistant"
              className="transition-colors hover:text-[#1C1B18] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              {copy.nav.assistant}
            </a>
            <a
              href="#experience"
              className="transition-colors hover:text-[#1C1B18] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              {copy.nav.experience}
            </a>
            <a
              href="#education"
              className="transition-colors hover:text-[#1C1B18] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              {copy.nav.education}
            </a>
            <a
              href="#skills"
              className="transition-colors hover:text-[#1C1B18] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              {copy.nav.skills}
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setIsCvModalOpen(true)}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#1E3A5F] px-4 py-2 text-xs font-medium text-[#FCF9F2] transition-opacity hover:opacity-90 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F]"
            >
              <span>{copy.nav.viewCv}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 sm:px-8">
        {/* Hero Split */}
        <section className="py-10 sm:py-14">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Editorial Introduction */}
            <div className="flex flex-col justify-between lg:col-span-5">
              <div className="space-y-6">
                <p className="text-xs font-medium tracking-wide text-[#5B564D]">
                  {copy.hero.kicker}
                </p>

                <h1 className="font-display text-4xl font-medium leading-[1.08] tracking-tight text-[#1C1B18] text-balance sm:text-5xl">
                  {copy.hero.headline}
                </h1>

                <p className="max-w-[58ch] text-[15.5px] leading-relaxed text-[#5B564D]">
                  {copy.hero.lead}
                </p>

                {/* 5-Language Switcher in Hero Workspace */}
                <div className="pt-1">
                  <div
                    role="group"
                    aria-label="Language selection"
                    className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-[#EFE9DC] p-1"
                  >
                    {LANGUAGE_OPTIONS.map((opt) => {
                      const active = opt.code === language;
                      return (
                        <button
                          key={opt.code}
                          type="button"
                          onClick={() => changeLanguage(opt.code)}
                          className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#1E3A5F] ${
                            active
                              ? 'bg-[#FCF9F2] text-[#1C1B18] shadow-xs'
                              : 'text-[#5B564D] hover:text-[#1C1B18]'
                          }`}
                        >
                          {opt.nativeLabel}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Primary & Audio CTAs */}
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleStartHeroDiscussion}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#1C1B18] px-5 py-2.5 text-sm font-medium text-[#FCF9F2] transition-opacity hover:opacity-90 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F]"
                  >
                    {isConversationActive ? copy.studio.endConversation : copy.hero.primaryCta}
                  </button>

                  <button
                    type="button"
                    onClick={handleSpeakIntro}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#1C1B18]/15 bg-[#FCF9F2] px-4 py-2.5 text-sm font-medium text-[#1C1B18] transition-colors hover:bg-[#EFE9DC]/70 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F]"
                  >
                    {activeAudioId === 'hero-intro' && isPlaying ? (
                      <Pause className="h-4 w-4 text-[#1E3A5F]" />
                    ) : (
                      <Volume2 className="h-4 w-4 text-[#1E3A5F]" />
                    )}
                    <span>{copy.hero.listenIntroCta}</span>
                  </button>
                </div>
              </div>

              <div className="mt-10 border-t border-[#1C1B18]/10 pt-5 text-xs text-[#5B564D]">
                <span>{copy.hero.availabilityLine}</span>
                <span aria-hidden="true" className="mx-2">
                  ·
                </span>
                <a
                  href="mailto:matteo.olivier@icloud.com"
                  className="font-medium text-[#1C1B18] hover:underline underline-offset-4"
                >
                  matteo.olivier@icloud.com
                </a>
              </div>
            </div>

            {/* Right Voice Assistant Studio */}
            <div className="lg:col-span-7">
              <VoiceStudio
                language={language}
                voiceName={voiceName}
                onVoiceChange={setVoiceName}
                autoSpeak={autoSpeak}
                onToggleAutoSpeak={() => setAutoSpeak((v) => !v)}
                messages={messages}
                isGeneratingText={isGeneratingText}
                isSynthesizingAudio={isSynthesizingAudio}
                isPlaying={isPlaying}
                isPaused={isPaused}
                activeAudioId={activeAudioId}
                playbackProgress={playbackProgress}
                audioLevels={audioLevels}
                isRecording={isRecording}
                isTranscribing={isTranscribing}
                isConversationActive={isConversationActive}
                isListeningInConversation={isListeningInConversation}
                isUserSpeaking={isUserSpeaking}
                micLevel={micLevel}
                error={error}
                onClearError={clearError}
                onSendMessage={sendMessage}
                onSpeakText={speakText}
                onTogglePlayPause={togglePlayPause}
                onStopAudio={stopAudio}
                onToggleRecording={startRecording}
                onStartConversation={startConversation}
                onEndConversation={endConversation}
                onCommitTurn={commitCurrentTurn}
                onInterruptAndListen={interruptAndListen}
                onReset={resetConversation}
                inputRef={inputRef}
              />
            </div>
          </div>
        </section>

        {/* Full-Width Key Metrics Strip */}
        <section aria-label="Repères clés" className="border-y border-[#1C1B18]/10 py-7">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            {copy.metrics.map((metric) => (
              <div key={metric.value} className="space-y-1">
                <p className="font-display text-2xl font-medium tracking-tight text-[#1C1B18] tabular-nums">
                  {metric.value}
                </p>
                <p className="text-xs leading-relaxed text-[#5B564D]">{metric.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 01. Professional Experience */}
        <section id="experience" className="py-14 sm:py-16">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="text-xs font-medium text-[#1E3A5F] tabular-nums">
                {copy.sections.experienceNumber}.
              </p>
              <h2 className="mt-1 font-display text-3xl font-medium tracking-tight text-[#1C1B18]">
                {copy.sections.experienceTitle}
              </h2>
            </div>

            <div className="divide-y divide-[#1C1B18]/10 border-t border-[#1C1B18]/10 lg:col-span-8 lg:border-t-0">
              {EXPERIENCES.map((exp) => {
                const expAudioId = `exp-${exp.id}`;
                const isExpPlaying = activeAudioId === expAudioId && isPlaying;
                const speechBody = `${exp.role[language]}, ${exp.company}, ${exp.location[language]}, ${exp.period[language]}. ${exp.summary[language]}`;
                return (
                  <article key={exp.id} className="py-6 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div className="space-y-1">
                        <h3 className="text-base font-semibold text-[#1C1B18]">
                          {exp.role[language]}
                        </h3>
                        <p className="text-xs text-[#5B564D] tabular-nums">
                          <span>{exp.company}</span>
                          <span aria-hidden="true" className="mx-1.5">
                            ·
                          </span>
                          <span>{exp.location[language]}</span>
                          <span aria-hidden="true" className="mx-1.5">
                            ·
                          </span>
                          <span>{exp.period[language]}</span>
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          isExpPlaying
                            ? togglePlayPause()
                            : speakText(speechBody, expAudioId, language, 'expressive')
                        }
                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#1C1B18]/12 bg-[#FCF9F2] px-3 py-1 text-xs font-medium text-[#5B564D] transition-colors hover:bg-[#EFE9DC] hover:text-[#1C1B18] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#1E3A5F]"
                      >
                        {isExpPlaying ? (
                          <Pause className="h-3.5 w-3.5 text-[#1E3A5F]" />
                        ) : (
                          <Volume2 className="h-3.5 w-3.5 text-[#1E3A5F]" />
                        )}
                        <span>{copy.sections.listenSection}</span>
                      </button>
                    </div>

                    <p className="mt-3 max-w-[65ch] text-[15px] leading-relaxed text-[#5B564D]">
                      {exp.summary[language]}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* 02. Education */}
        <section id="education" className="border-t border-[#1C1B18]/10 py-14 sm:py-16">
          <div className="mb-8 flex items-baseline justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#1E3A5F] tabular-nums">
                {copy.sections.educationNumber}.
              </p>
              <h2 className="mt-1 font-display text-3xl font-medium tracking-tight text-[#1C1B18]">
                {copy.sections.educationTitle}
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {EDUCATION.map((edu) => (
              <article
                key={edu.id}
                className="flex flex-col justify-between rounded-xl border border-[#1C1B18]/10 bg-[#FCF9F2] p-6"
              >
                <div>
                  <p className="text-xs font-medium text-[#5B564D] tabular-nums">
                    <span>{edu.period}</span>
                    <span aria-hidden="true" className="mx-1.5">
                      ·
                    </span>
                    <span>{edu.location}</span>
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-medium leading-snug text-[#1C1B18]">
                    {edu.degree[language]}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-[#1E3A5F]">{edu.institution}</p>
                </div>

                <p className="mt-4 border-t border-[#1C1B18]/8 pt-4 text-sm leading-relaxed text-[#5B564D]">
                  {edu.focus[language]}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* 03. Skills & Personal Languages */}
        <section id="skills" className="border-t border-[#1C1B18]/10 py-14 sm:py-16">
          <div className="mb-8">
            <p className="text-xs font-medium text-[#1E3A5F] tabular-nums">
              {copy.sections.skillsNumber}.
            </p>
            <h2 className="mt-1 font-display text-3xl font-medium tracking-tight text-[#1C1B18]">
              {copy.sections.skillsTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
            <div>
              <h3 className="border-b border-[#1C1B18]/10 pb-2.5 text-sm font-semibold text-[#1C1B18]">
                {copy.sections.hardSkillsHeading}
              </h3>
              <ul className="mt-4 space-y-3 text-[15px] leading-relaxed text-[#5B564D]">
                {copy.skills.hard.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="border-b border-[#1C1B18]/10 pb-2.5 text-sm font-semibold text-[#1C1B18]">
                {copy.sections.softSkillsHeading}
              </h3>
              <ul className="mt-4 space-y-3 text-[15px] leading-relaxed text-[#5B564D]">
                {copy.skills.soft.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="border-b border-[#1C1B18]/10 pb-2.5 text-sm font-semibold text-[#1C1B18]">
                {copy.sections.languagesHeading}
              </h3>
              <ul className="mt-4 space-y-3 text-[15px] leading-relaxed text-[#5B564D]">
                {copy.skills.personalLanguages.map((langItem) => (
                  <li key={langItem.name}>
                    <span className="font-medium text-[#1C1B18]">{langItem.name}</span>
                    <span aria-hidden="true" className="mx-1.5">
                      ·
                    </span>
                    <span>{langItem.detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 04. Official CV Document */}
        <section className="border-t border-[#1C1B18]/10 py-14 sm:py-16">
          <div className="flex flex-col justify-between gap-6 rounded-xl border border-[#1C1B18]/10 bg-[#FCF9F2] p-6 sm:flex-row sm:items-center sm:p-8">
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-[#1E3A5F] tabular-nums">
                {copy.sections.cvDocumentNumber}.
              </p>
              <h2 className="font-display text-3xl font-medium tracking-tight text-[#1C1B18]">
                {copy.sections.cvDocumentTitle}
              </h2>
              <p className="max-w-[56ch] text-sm leading-relaxed text-[#5B564D]">
                {copy.sections.cvDocumentLead}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setIsCvModalOpen(true)}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#1C1B18]/15 bg-[#F7F3EB] px-4 py-2 text-xs font-medium text-[#1C1B18] transition-colors hover:bg-[#EFE9DC] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#1E3A5F]"
              >
                <FileText className="h-4 w-4" />
                <span>{copy.sections.openPdf}</span>
              </button>

              <a
                href={CV_PDF_URL}
                download="CV_Matteo_Olivier_2025.pdf"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#1E3A5F] px-4 py-2 text-xs font-medium text-[#FCF9F2] transition-opacity hover:opacity-90 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#1E3A5F]"
              >
                <Download className="h-4 w-4" />
                <span>{copy.sections.downloadPdf}</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#1C1B18]/10 py-8">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-4 px-6 text-xs text-[#5B564D] sm:flex-row sm:items-center sm:px-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium text-[#1C1B18]">Mattéo Olivier</span>
            <span aria-hidden="true">·</span>
            <span>{copy.footer.mobility}</span>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <a
              href="mailto:matteo.olivier@icloud.com"
              className="inline-flex items-center gap-1 hover:text-[#1C1B18] hover:underline underline-offset-4"
            >
              <span>matteo.olivier@icloud.com</span>
              <ArrowUpRight className="h-3 w-3" />
            </a>
            <span aria-hidden="true">·</span>
            <a
              href="tel:+33616773611"
              className="tabular-nums hover:text-[#1C1B18] hover:underline underline-offset-4"
            >
              +33 6 16 77 36 11
            </a>
          </div>
        </div>
      </footer>

      <CvPreviewModal
        isOpen={isCvModalOpen}
        language={language}
        onClose={() => setIsCvModalOpen(false)}
      />
    </div>
  );
}
