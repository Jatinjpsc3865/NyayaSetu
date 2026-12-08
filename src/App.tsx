import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FileText } from 'lucide-react';
import { AuditVerdictBanner } from './components/AuditVerdictBanner';
import { AuroraBackdrop } from './components/AuroraBackdrop';
import { DisputeLetterModal } from './components/DisputeLetterModal';
import { DocumentViewer } from './components/DocumentViewer';
import { Header } from './components/Header';
import { PrivacyShieldBar } from './components/PrivacyShieldBar';
import { SampleSelectorBar } from './components/SampleSelectorBar';
import { SvgTetherOverlay } from './components/SvgTetherOverlay';
import {
  AuditSectionFilterId,
  VernacularBreakdown,
} from './components/VernacularBreakdown';
import { SAMPLE_DOCUMENTS } from './data/samples';
import { LanguageCode, SampleDocument } from './types';
import { runDeterministicAudit } from './utils/auditEngine';
import { LANGUAGES, UI_LABELS } from './utils/i18n';
import { useScrollReveal } from './utils/motion';
import { parseUploadedNoticeFile } from './utils/ocrFallback';
import { scrubPiiLocally } from './utils/piiScrubber';

export const App: React.FC = () => {
  const [documents, setDocuments] = useState<SampleDocument[]>(SAMPLE_DOCUMENTS);
  const [activeDocId, setActiveDocId] = useState<string | null>(
    SAMPLE_DOCUMENTS[0].id
  );
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [isDark, setIsDark] = useState(false);

  const [isDecoding, setIsDecoding] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<AuditSectionFilterId>('all');

  const [checkedStepsByDoc, setCheckedStepsByDoc] = useState<
    Record<string, Record<number, boolean>>
  >({});

  const [activeBboxIds, setActiveBboxIds] = useState<string[]>([]);
  const [shouldAutoScroll, setShouldAutoScroll] = useState(false);
  const [tetherSourceEl, setTetherSourceEl] = useState<HTMLElement | null>(null);
  const boxRefsMap = useRef<Record<string, HTMLElement | null>>({});

  const [mobileDocExpanded, setMobileDocExpanded] = useState(false);
  const [isLetterModalOpen, setIsLetterModalOpen] = useState(false);

  const [speechState, setSpeechState] = useState<'idle' | 'playing' | 'paused'>(
    'idle'
  );
  const speechSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;
  const footerReveal = useScrollReveal<HTMLElement>();

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  const activeDoc = useMemo(
    () =>
      activeDocId
        ? documents.find((d) => d.id === activeDocId) ?? null
        : null,
    [documents, activeDocId]
  );

  // Cancel speech on doc/language/tab change without resetting scroll position
  useEffect(() => {
    if (speechSupported) {
      window.speechSynthesis.cancel();
    }
    setSpeechState('idle');
    return () => {
      if (speechSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [activeDocId, language, activeFilter, speechSupported]);

  const scrubResult = useMemo(
    () => (activeDoc ? scrubPiiLocally(activeDoc.rawText) : null),
    [activeDoc]
  );

  const auditResult = useMemo(
    () => (activeDoc ? runDeterministicAudit(activeDoc) : null),
    [activeDoc]
  );

  const labels = UI_LABELS[language];

  const handleToggleSpeech = () => {
    if (!speechSupported || !activeDoc) return;

    if (speechState === 'playing') {
      window.speechSynthesis.pause();
      setSpeechState('paused');
      return;
    }

    if (speechState === 'paused') {
      window.speechSynthesis.resume();
      setSpeechState('playing');
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(
      activeDoc.voiceScript[language]
    );
    const langMeta = LANGUAGES.find((l) => l.code === language);
    utterance.lang = langMeta?.speechLang ?? 'en-IN';
    utterance.rate = 0.96;

    const voices = window.speechSynthesis.getVoices();
    const exactVoice =
      voices.find((v) => v.lang.toLowerCase() === utterance.lang.toLowerCase()) ??
      voices.find((v) =>
        v.lang.toLowerCase().startsWith(utterance.lang.split('-')[0])
      );
    if (exactVoice) {
      utterance.voice = exactVoice;
    }

    utterance.onend = () => setSpeechState('idle');
    utterance.onerror = () => setSpeechState('idle');

    setSpeechState('playing');
    window.speechSynthesis.speak(utterance);
  };

  const handleStopSpeech = () => {
    if (!speechSupported) return;
    window.speechSynthesis.cancel();
    setSpeechState('idle');
  };

  const triggerDecodeTransition = (nextDocId: string) => {
    setUploadError(null);
    setActiveDocId(nextDocId);
    setActiveFilter('all');
    setActiveBboxIds([]);
    setTetherSourceEl(null);
    setShouldAutoScroll(false);
    setIsDecoding(true);
    window.setTimeout(() => {
      setIsDecoding(false);
    }, 140);
  };

  const handleSelectSample = (doc: SampleDocument) => {
    triggerDecodeTransition(doc.id);
  };

  const handleFileUpload = async (file: File) => {
    const allowedExt = /\.(pdf|png|jpe?g|webp|txt)$/i;
    if (!allowedExt.test(file.name) && !file.type.startsWith('image/')) {
      setUploadError(
        'Unsupported file format. Please upload a PDF, PNG, JPG, or TXT notice.'
      );
      return;
    }

    setUploadError(null);
    setIsUploading(true);
    setIsDecoding(true);
    try {
      const parsedDoc = await parseUploadedNoticeFile(file);
      setDocuments((prev) => {
        const base = prev.filter((d) => d.kind !== 'custom_upload');
        return [...base, parsedDoc];
      });
      setActiveDocId(parsedDoc.id);
      setActiveFilter('all');
      setActiveBboxIds([]);
      setTetherSourceEl(null);
      setShouldAutoScroll(false);
    } catch (err) {
      setUploadError(
        err instanceof Error && err.message
          ? err.message
          : 'Could not read the uploaded file locally. Please try another PDF, image, or sample notice.'
      );
    } finally {
      setIsUploading(false);
      window.setTimeout(() => setIsDecoding(false), 140);
    }
  };

  const handleViewInDocument = (
    bboxIds: string[],
    autoScroll = true,
    sourceEl?: HTMLElement | null
  ) => {
    setShouldAutoScroll(autoScroll);
    setActiveBboxIds(bboxIds);
    if (sourceEl !== undefined) {
      setTetherSourceEl(sourceEl);
    }
    if (autoScroll) {
      setMobileDocExpanded(true);
    }
  };

  const currentDocCheckedSteps = activeDoc
    ? checkedStepsByDoc[activeDoc.id] ?? {}
    : {};

  const primaryBoxId = activeBboxIds[0];
  const tetherTargetEl = primaryBoxId
    ? boxRefsMap.current[primaryBoxId] ?? null
    : null;

  return (
    <div
      className="relative min-h-screen flex flex-col"
      style={{ color: 'var(--text-primary)' }}
    >
      {/* Multi-Layered Luminous Aurora & Architectural Topo-Grid Backdrop */}
      <AuroraBackdrop />

      {/* Flat SVG Tether Beam bridging split-screen gutter */}
      <SvgTetherOverlay
        sourceEl={tetherSourceEl}
        targetEl={tetherTargetEl}
        activeKey={`${activeDocId ?? 'none'}-${primaryBoxId ?? 'none'}`}
      />

      {/* Top Flat Charcoal Command Header */}
      <Header
        language={language}
        onLanguageChange={setLanguage}
        isDark={isDark}
        onToggleDark={() => setIsDark((d) => !d)}
      />

      {/* Main 1440px Workspace */}
      <main className="relative z-10 flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 pb-28 lg:pb-12 space-y-4">
        <SampleSelectorBar
          samples={documents}
          activeDoc={activeDoc}
          language={language}
          onSelectSample={handleSelectSample}
          onFileUpload={handleFileUpload}
          isUploading={isUploading}
          uploadError={uploadError}
        />

        {activeDoc && scrubResult && (
          <PrivacyShieldBar
            docId={activeDoc.id}
            scrubResult={scrubResult}
            language={language}
          />
        )}

        {isDecoding && (
          <section
            role="status"
            aria-live="polite"
            aria-label="Decoding notice"
            className="space-y-4"
          >
            <div
              className="civic-card px-4 py-3 text-[14px] font-semibold"
              style={{ color: 'var(--text-secondary)' }}
            >
              Decoding and auditing document locally…
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-6 h-[560px] civic-card" />
              <div className="lg:col-span-6 space-y-4">
                <div className="h-52 civic-card" />
                <div className="h-44 civic-card" />
                <div className="h-44 civic-card" />
              </div>
            </div>
          </section>
        )}

        {!isDecoding && !activeDoc && (
          <section className="civic-card p-10 text-center space-y-3">
            <div
              className="w-12 h-12 rounded-xl mx-auto flex items-center justify-center border"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-muted)',
              }}
            >
              <FileText className="w-6 h-6" aria-hidden="true" />
            </div>
            <h2
              className="font-display text-[20px] font-bold"
              style={{ color: 'var(--text-primary)' }}
            >
              {labels.emptyStateTitle}
            </h2>
            <p
              className="text-[15px] max-w-[65ch] mx-auto leading-[1.65]"
              style={{ color: 'var(--text-secondary)' }}
            >
              {labels.emptyStateSubtitle}
            </p>
          </section>
        )}

        {!isDecoding && activeDoc && auditResult && scrubResult && (
          <div
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
            style={{ perspective: '1200px' }}
          >
            <div className="lg:col-span-6 lg:sticky lg:top-20 spatial-enter-left">
              <DocumentViewer
                doc={activeDoc}
                scrubbedText={scrubResult.scrubbedText}
                language={language}
                activeBboxIds={activeBboxIds}
                shouldAutoScroll={shouldAutoScroll}
                onRegisterBoxRef={(id, el) => {
                  boxRefsMap.current[id] = el;
                }}
                onSelectBbox={(id) => {
                  setShouldAutoScroll(false);
                  setTetherSourceEl(null);
                  setActiveBboxIds(id ? [id] : []);
                }}
                mobileExpanded={mobileDocExpanded}
                onToggleMobileExpand={setMobileDocExpanded}
              />
            </div>

            <div className="lg:col-span-6 space-y-4 spatial-enter-right">
              <AuditVerdictBanner
                docId={activeDoc.id}
                audit={auditResult}
                language={language}
                speechState={speechState}
                speechSupported={speechSupported}
                onToggleSpeech={handleToggleSpeech}
                onStopSpeech={handleStopSpeech}
                onOpenDisputeLetter={() => setIsLetterModalOpen(true)}
              />

              <VernacularBreakdown
                doc={activeDoc}
                audit={auditResult}
                language={language}
                activeFilter={activeFilter}
                onFilterChange={setActiveFilter}
                activeBboxIds={activeBboxIds}
                checkedSteps={currentDocCheckedSteps}
                onToggleStep={(stepIdx) => {
                  setCheckedStepsByDoc((prev) => ({
                    ...prev,
                    [activeDoc.id]: {
                      ...(prev[activeDoc.id] ?? {}),
                      [stepIdx]: !prev[activeDoc.id]?.[stepIdx],
                    },
                  }));
                }}
                onViewInDocument={handleViewInDocument}
              />
            </div>
          </div>
        )}
        {/* Grounded Legal & Contact Footer */}
        <footer
          ref={footerReveal.ref}
          className={`pt-4 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[13px] ui-scroll-reveal ${
            footerReveal.revealed ? 'is-revealed' : ''
          }`}
          style={{
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-muted)',
          }}
        >
          <p className="max-w-[65ch]">
            Informational civic audit only — verify all amounts against your original bill before filing. Not formal legal advice.
          </p>
          <a
            href="mailto:support@nyayasetu.in"
            className="font-semibold underline underline-offset-4 hover:text-[var(--text-primary)] ui-input-transition shrink-0"
            style={{ color: 'var(--text-secondary)' }}
          >
            Report an issue / Contact
          </a>
        </footer>
      </main>

      {/* Sticky Bottom Action Bar on Mobile (< lg) */}
      {activeDoc && !isDecoding && (
        <div
          className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t px-4 py-3 flex items-center gap-3"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <button
            type="button"
            onClick={() => setIsLetterModalOpen(true)}
            className="flex-1 inline-flex items-center justify-center h-11 px-4 rounded-lg border border-transparent bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-[var(--brand-on)] text-[14px] font-bold ui-transition ui-btn-hover btn-specular active:scale-[0.98] truncate"
          >
            {labels.generateLetterBtn}
          </button>

          <button
            type="button"
            disabled={!speechSupported}
            title={
              !speechSupported
                ? 'Voice readout is not supported in this browser'
                : undefined
            }
            onClick={handleToggleSpeech}
            className={`inline-flex items-center justify-center h-11 px-4 rounded-lg text-[14px] font-semibold border shrink-0 ui-transition ui-btn-hover active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed ${
              speechState === 'playing'
                ? 'bg-[var(--brand)] border-transparent hover:bg-[var(--brand-hover)] text-[var(--brand-on)]'
                : 'bg-[var(--bg-subtle)] border-[var(--border-strong)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)]'
            }`}
          >
            {speechState === 'playing' ? labels.pauseBtn : labels.listenBtn}
          </button>
        </div>
      )}

      {activeDoc && (
        <DisputeLetterModal
          doc={activeDoc}
          language={language}
          isOpen={isLetterModalOpen}
          onClose={() => setIsLetterModalOpen(false)}
        />
      )}
    </div>
  );
};

export default App;
