import React, { useMemo, useState } from 'react';
import { AuditVerdictBanner } from './components/AuditVerdictBanner';
import { DisputeLetterModal } from './components/DisputeLetterModal';
import { DocumentViewer } from './components/DocumentViewer';
import { Header } from './components/Header';
import { PrivacyShieldBar } from './components/PrivacyShieldBar';
import { SampleSelectorBar } from './components/SampleSelectorBar';
import { VernacularBreakdown } from './components/VernacularBreakdown';
import { SAMPLE_DOCUMENTS } from './data/samples';
import { LanguageCode, SampleDocument } from './types';
import { runDeterministicAudit } from './utils/auditEngine';
import { parseUploadedNoticeFile } from './utils/ocrFallback';
import { scrubPiiLocally } from './utils/piiScrubber';

export const App: React.FC = () => {
  const [documents, setDocuments] = useState<SampleDocument[]>(SAMPLE_DOCUMENTS);
  const [activeDocId, setActiveDocId] = useState<string>(SAMPLE_DOCUMENTS[0].id);
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [hoveredBboxIds, setHoveredBboxIds] = useState<string[]>([]);
  const [lockedBboxId, setLockedBboxId] = useState<string | null>(null);
  const [shouldAutoScroll, setShouldAutoScroll] = useState(false);
  const [isLetterModalOpen, setIsLetterModalOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const activeDoc = useMemo(
    () => documents.find((d) => d.id === activeDocId) ?? documents[0],
    [documents, activeDocId]
  );

  // Module A: Real-time client-side PII masking
  const scrubResult = useMemo(
    () => scrubPiiLocally(activeDoc.rawText),
    [activeDoc.rawText]
  );

  // Module C: Deterministic math & regulatory "trap" audit
  const auditResult = useMemo(
    () => runDeterministicAudit(activeDoc),
    [activeDoc]
  );

  // Combine locked selection or hovered bounding boxes
  const effectiveBboxIds = useMemo(() => {
    if (hoveredBboxIds.length > 0) return hoveredBboxIds;
    return lockedBboxId ? [lockedBboxId] : [];
  }, [hoveredBboxIds, lockedBboxId]);

  const handleSelectSample = (doc: SampleDocument) => {
    setActiveDocId(doc.id);
    setHoveredBboxIds([]);
    setLockedBboxId(null);
  };

  const handleFileUpload = async (file: File) => {
    setIsUploading(true);
    try {
      const parsedDoc = await parseUploadedNoticeFile(file);
      setDocuments((prev) => {
        const base = prev.filter((d) => d.kind !== 'custom_upload');
        return [...base, parsedDoc];
      });
      setActiveDocId(parsedDoc.id);
      setHoveredBboxIds([]);
      setLockedBboxId(null);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Header */}
      <Header language={language} />

      {/* Top Control Strip */}
      <SampleSelectorBar
        samples={documents}
        activeDocId={activeDoc.id}
        language={language}
        onSelectSample={handleSelectSample}
        onLanguageChange={setLanguage}
        onFileUpload={handleFileUpload}
        isUploading={isUploading}
      />

      {/* Main Workspace */}
      <main className="flex-1 max-w-[1480px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-4">
        {/* Module A: Privacy Shield Bar & Payload Diff Inspector */}
        <PrivacyShieldBar scrubResult={scrubResult} language={language} />

        {/* Responsive 50 / 50 Split Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Pane (50%): Module B Document Facsimile + Bounding Boxes */}
          <div className="lg:col-span-6 lg:sticky lg:top-4">
            <DocumentViewer
              doc={activeDoc}
              language={language}
              activeBboxIds={effectiveBboxIds}
              shouldAutoScroll={shouldAutoScroll}
              onSelectBbox={(id) => {
                setShouldAutoScroll(false);
                setLockedBboxId(id);
                setHoveredBboxIds([]);
              }}
            />
          </div>

          {/* Right Pane (50%): Module C Audit Verdict + Module D Vernacular Cards & Voice + Module E CTA */}
          <div className="lg:col-span-6 space-y-4">
            <AuditVerdictBanner
              audit={auditResult}
              language={language}
              onHighlightBbox={(ids) => {
                setShouldAutoScroll(ids.length > 0);
                setHoveredBboxIds(ids);
              }}
            />

            <VernacularBreakdown
              doc={activeDoc}
              language={language}
              activeBboxIds={effectiveBboxIds}
              onHighlightBbox={(ids) => {
                setShouldAutoScroll(ids.length > 0);
                setHoveredBboxIds(ids);
              }}
              onOpenDisputeLetter={() => setIsLetterModalOpen(true)}
            />
          </div>
        </div>
      </main>

      {/* Module E: One-Click Formal Dispute & Escalation Letter Drafter */}
      <DisputeLetterModal
        doc={activeDoc}
        language={language}
        isOpen={isLetterModalOpen}
        onClose={() => setIsLetterModalOpen(false)}
      />
    </div>
  );
};

export default App;
