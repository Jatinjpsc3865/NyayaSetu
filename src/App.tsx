import React, { useEffect, useMemo, useState } from 'react';
import { FileCheck2, FileText, Pause, Play, Volume2 } from 'lucide-react';
import { AuditVerdictBanner } from './components/AuditVerdictBanner';
import { DisputeLetterModal } from './components/DisputeLetterModal';
import { DocumentViewer } from './components/DocumentViewer';
import { Header } from './components/Header';
import { PrivacyShieldBar } from './components/PrivacyShieldBar';
import { ProgressStepper } from './components/ProgressStepper';
import { SampleSelectorBar } from './components/SampleSelectorBar';
import {
  AnalysisTabId,
  VernacularBreakdown,
} from './components/VernacularBreakdown';
import { SAMPLE_DOCUMENTS } from './data/samples';
import { LanguageCode, SampleDocument } from './types';
import { runDeterministicAudit } from './utils/auditEngine';
import { LANGUAGES, UI_LABELS } from './utils/i18n';
import { parseUploadedNoticeFile } from './utils/ocrFallback';
import { scrubPiiLocally } from './utils/piiScrubber';

export const App: React.FC = () => {
  const [documents, setDocuments] = useState<SampleDocument[]>(SAMPLE_DOCUMENTS);
  const [activeDocId, setActiveDocId] = useState<string | null>(
    SAMPLE_DOCUMENTS[0].id
  );
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [isDark, setIsDark] = useState(false);

  const [isInputExpanded, setIsInputExpanded] = useState(false);
  const [isDecoding, setIsDecoding] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AnalysisTabId>('summary');
  const [checkedStepsByDoc, setCheckedStepsByDoc] = useState<
    Record<string, Record<number, boolean>>
  >({});

  const [activeBboxIds, setActiveBboxIds] = useState<string[]>([]);
  const [shouldAutoScroll, setShouldAutoScroll] = useState(false);
  const [mobileDocExpanded, setMobileDocExpanded] = useState(false);
  const [isLetterModalOpen, setIsLetterModalOpen] = useState(false);

  // Shared Speech Synthesis state for Verdict Hero + Sticky Mobile Action Bar
  const [speechState, setSpeechState] = useState<'idle' | 'playing' | 'paused'>(
    'idle'
  );
  const speechSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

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

  // Stop speech when document or language changes (never touches scroll position)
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
  }, [activeDocId, language, speechSupported]);

  // Module A: Real-time client-side PII masking
  const scrubResult = useMemo(
    () => (activeDoc ? scrubPiiLocally(activeDoc.rawText) : null),
    [activeDoc]
  );

  // Module C: Deterministic math & regulatory "trap" audit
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
    setIsInputExpanded(false);
    setActiveBboxIds([]);
    setShouldAutoScroll(false);
    setActiveTab('summary');
    setIsDecoding(true);
    window.setTimeout(() => {
      setIsDecoding(false);
    }, 220);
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
      setIsInputExpanded(false);
      setActiveBboxIds([]);
      setShouldAutoScroll(false);
      setActiveTab('summary');
    } catch (err) {
      setUploadError(
        err instanceof Error && err.message
          ? err.message
          : 'Could not read the uploaded file locally. Please try another PDF, image, or sample notice.'
      );
    } finally {
      setIsUploading(false);
      window.setTimeout(() => setIsDecoding(false), 200);
    }
  };

  const handleClearNotice = () => {
    setActiveDocId(null);
    setIsInputExpanded(true);
    setActiveBboxIds([]);
    setUploadError(null);
  };

  const handleViewInDocument = (bboxIds: string[]) => {
    setShouldAutoScroll(true);
    setActiveBboxIds(bboxIds);
    setMobileDocExpanded(true);
  };

  const currentDocCheckedSteps = activeDoc
    ? checkedStepsByDoc[activeDoc.id] ?? {}
    : {};

  const hasCheckedAnyStep = Object.values(currentDocCheckedSteps).some(Boolean);

  // Progress Stepper: 1 Upload -> 2 Decode -> 3 Act
  const currentStep: 1 | 2 | 3 =
    !activeDoc || isInputExpanded
      ? 1
      : isLetterModalOpen || activeTab === 'nextSteps' || hasCheckedAnyStep
        ? 3
        : 2;

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: 'var(--bg-app)', color: 'var(--text-primary)' }}
    >
      {/* A. Slim Sticky Header */}
      <Header
        language={language}
        onLanguageChange={setLanguage}
        isDark={isDark}
        onToggleDark={() => setIsDark((d) => !d)}
      />

      {/* Main Content */}
      <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-28 lg:pb-12 space-y-6">
        {/* Progress Stepper */}
        <ProgressStepper
          currentStep={currentStep}
          language={language}
          onStepClick={(step) => {
            if (step === 1) {
              setIsInputExpanded(true);
            } else if (step === 2 && activeDoc) {
              setIsInputExpanded(false);
              setActiveTab('summary');
            } else if (step === 3 && activeDoc) {
              setIsInputExpanded(false);
              setActiveTab('nextSteps');
            }
          }}
        />

        {/* B. Collapsible Input Section */}
        <SampleSelectorBar
          samples={documents}
          activeDoc={activeDoc}
          language={language}
          isExpanded={isInputExpanded || !activeDoc}
          onToggleExpand={setIsInputExpanded}
          onSelectSample={handleSelectSample}
          onClearNotice={handleClearNotice}
          onFileUpload={handleFileUpload}
          isUploading={isUploading}
          uploadError={uploadError}
        />

        {/* Loading Skeleton State */}
        {isDecoding && (
          <section
            aria-label="Decoding notice"
            className="space-y-6 animate-pulse"
          >
            <div
              className="h-52 rounded-2xl border"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
              }}
            />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div
                className="lg:col-span-6 h-96 rounded-2xl border"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                }}
              />
              <div
                className="lg:col-span-6 h-96 rounded-2xl border"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                }}
              />
            </div>
          </section>
        )}

        {/* Empty State */}
        {!isDecoding && !activeDoc && (
          <section
            className="rounded-2xl border p-10 text-center space-y-3"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div
              className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                color: 'var(--text-muted)',
              }}
            >
              <FileText className="w-6 h-6" aria-hidden="true" />
            </div>
            <h2
              className="text-[20px] font-bold"
              style={{ color: 'var(--text-primary)' }}
            >
              {labels.emptyStateTitle}
            </h2>
            <p
              className="text-[15px] max-w-md mx-auto"
              style={{ color: 'var(--text-secondary)' }}
            >
              {labels.emptyStateSubtitle}
            </p>
          </section>
        )}

        {/* Active Decoded Workspace */}
        {!isDecoding && activeDoc && auditResult && scrubResult && (
          <>
            {/* F. Thin Privacy Shield Line + Side Drawer */}
            <PrivacyShieldBar scrubResult={scrubResult} language={language} />

            {/* C. Verdict Hero Card */}
            <AuditVerdictBanner
              audit={auditResult}
              language={language}
              speechState={speechState}
              speechSupported={speechSupported}
              onToggleSpeech={handleToggleSpeech}
              onStopSpeech={handleStopSpeech}
              onOpenDisputeLetter={() => setIsLetterModalOpen(true)}
            />

            {/* D. Two-Column Desktop Workspace (Left: Document Viewer, Right: 5 Tabs) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column (Collapsible on mobile right under Verdict) */}
              <div className="lg:col-span-6 lg:sticky lg:top-20">
                <DocumentViewer
                  doc={activeDoc}
                  scrubbedText={scrubResult.scrubbedText}
                  language={language}
                  activeBboxIds={activeBboxIds}
                  shouldAutoScroll={shouldAutoScroll}
                  onSelectBbox={(id) => {
                    setShouldAutoScroll(false);
                    setActiveBboxIds(id ? [id] : []);
                  }}
                  mobileExpanded={mobileDocExpanded}
                  onToggleMobileExpand={setMobileDocExpanded}
                />
              </div>

              {/* Right Column: Tabbed Breakdown */}
              <div className="lg:col-span-6">
                <VernacularBreakdown
                  doc={activeDoc}
                  audit={auditResult}
                  language={language}
                  activeTab={activeTab}
                  onTabChange={setActiveTab}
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
          </>
        )}
      </main>

      {/* Sticky Bottom Action Bar on Mobile (< lg) */}
      {activeDoc && !isDecoding && (
        <div
          className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t px-4 py-3 flex items-center gap-2.5 backdrop-blur-md"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--bg-surface) 94%, transparent)',
            borderColor: 'var(--border-subtle)',
            boxShadow: 'var(--shadow-elevated)',
          }}
        >
          <button
            type="button"
            onClick={() => setIsLetterModalOpen(true)}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-[14px] font-semibold text-white"
            style={{ backgroundColor: 'var(--brand-primary)' }}
          >
            <FileCheck2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{labels.generateLetterBtn}</span>
          </button>

          <button
            type="button"
            disabled={!speechSupported}
            onClick={handleToggleSpeech}
            aria-label={labels.listenBtn}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-[14px] font-semibold border shrink-0 disabled:opacity-50"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
          >
            {speechState === 'playing' ? (
              <Pause className="w-4 h-4" aria-hidden="true" />
            ) : speechState === 'paused' ? (
              <Play className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Volume2 className="w-4 h-4" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{labels.listenBtn}</span>
          </button>
        </div>
      )}

      {/* Formal Dispute Letter Modal */}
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
