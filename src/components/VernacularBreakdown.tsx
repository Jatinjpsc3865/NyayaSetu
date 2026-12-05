import React, { useEffect, useState } from 'react';
import {
  BadgeIndianRupee,
  CheckCircle2,
  Clock,
  FileCheck2,
  FileSearch,
  Pause,
  Play,
  Scale,
  Square,
  Volume2,
} from 'lucide-react';
import { LanguageCode, SampleDocument } from '../types';
import { LANGUAGES, UI_LABELS } from '../utils/i18n';

interface VernacularBreakdownProps {
  doc: SampleDocument;
  language: LanguageCode;
  activeBboxIds: string[];
  onHighlightBbox: (bboxIds: string[]) => void;
  onOpenDisputeLetter: () => void;
}

export const VernacularBreakdown: React.FC<VernacularBreakdownProps> = ({
  doc,
  language,
  activeBboxIds,
  onHighlightBbox,
  onOpenDisputeLetter,
}) => {
  const labels = UI_LABELS[language];
  const { vernacular } = doc;

  const [speechState, setSpeechState] = useState<'idle' | 'playing' | 'paused'>('idle');
  const speechSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  // Cancel any active speech when document or language changes or component unmounts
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
  }, [doc.id, language, speechSupported]);

  const handleToggleSpeech = () => {
    if (!speechSupported) return;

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
    const utterance = new SpeechSynthesisUtterance(doc.voiceScript[language]);
    const langMeta = LANGUAGES.find((l) => l.code === language);
    utterance.lang = langMeta?.speechLang ?? 'en-IN';
    utterance.rate = 0.96;

    // Pick a matching Indian voice if available on the user's browser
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

  const isCardActive = (bboxIds: string[]) =>
    bboxIds.some((id) => activeBboxIds.includes(id));

  return (
    <div className="space-y-4">
      {/* Live Voice Readout + Generate Formal Dispute Letter Action Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Voice Readout Player */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            disabled={!speechSupported}
            onClick={handleToggleSpeech}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all shadow-sm ${
              speechState === 'playing'
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                : 'bg-slate-900 hover:bg-slate-800 text-white disabled:opacity-50'
            }`}
          >
            {speechState === 'playing' ? (
              <>
                <Pause className="w-4 h-4" />
                {labels.pauseBtn}
              </>
            ) : speechState === 'paused' ? (
              <>
                <Play className="w-4 h-4" />
                {labels.listenBtn}
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4 text-emerald-400" />
                {labels.listenBtn}
              </>
            )}
          </button>

          {speechState !== 'idle' && (
            <>
              <button
                type="button"
                onClick={handleStopSpeech}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition-colors"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                {labels.stopBtn}
              </button>

              {/* Animated Audio Waveform Indicator */}
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200">
                <div className="flex items-end gap-0.5 h-4">
                  {[0, 1, 2, 3, 4].map((bar) => (
                    <span
                      key={bar}
                      style={{
                        animationDelay: `${bar * 120}ms`,
                        animationPlayState:
                          speechState === 'playing' ? 'running' : 'paused',
                      }}
                      className="w-1 h-4 bg-emerald-600 rounded-full voice-bar"
                    />
                  ))}
                </div>
                <span className="text-[11px] font-bold text-emerald-800">
                  {labels.speakingStatus}
                </span>
              </div>
            </>
          )}
        </div>

        {/* Module E Trigger CTA */}
        <button
          type="button"
          onClick={onOpenDisputeLetter}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#059669] hover:bg-emerald-700 text-white font-extrabold text-xs sm:text-sm shadow-md transition-all shrink-0"
        >
          <FileCheck2 className="w-4 h-4" />
          {labels.generateLetterBtn}
        </button>
      </div>

      {/* 4 Scannable Vernacular Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {/* Card 1: What This Document Is */}
        <div
          onClick={() =>
            onHighlightBbox(
              isCardActive(vernacular.whatIsThis.bboxIds)
                ? []
                : vernacular.whatIsThis.bboxIds
            )
          }
          className={`cursor-pointer bg-white rounded-2xl border-2 p-4 transition-colors shadow-sm ${
            isCardActive(vernacular.whatIsThis.bboxIds)
              ? 'border-[#0F172A] ring-2 ring-slate-900/15 shadow-md'
              : 'border-slate-200 hover:border-slate-400'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center shrink-0">
                <FileSearch className="w-4 h-4" />
              </div>
              <h4 className="font-extrabold text-sm sm:text-base text-slate-900">
                1. {vernacular.whatIsThis.title[language]}
              </h4>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              {labels.sourceLineVerified}
            </span>
          </div>
          <div className="text-xs font-bold text-sky-800 bg-sky-50 border border-sky-200 rounded-lg px-2.5 py-1.5 mb-2">
            {vernacular.whatIsThis.docType[language]}
          </div>
          <div className="text-xs font-semibold text-slate-500 mb-1.5">
            {vernacular.whatIsThis.issuer[language]}
          </div>
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
            {vernacular.whatIsThis.summary[language]}
          </p>
        </div>

        {/* Card 2: Amount & Audit Breakdown */}
        <div
          onClick={() =>
            onHighlightBbox(
              isCardActive(vernacular.amountAndAudit.bboxIds)
                ? []
                : vernacular.amountAndAudit.bboxIds
            )
          }
          className={`cursor-pointer bg-white rounded-2xl border-2 p-4 transition-colors shadow-sm ${
            isCardActive(vernacular.amountAndAudit.bboxIds)
              ? 'border-[#DC2626] ring-2 ring-red-500/15 shadow-md'
              : 'border-slate-200 hover:border-red-300'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#DC2626] text-white flex items-center justify-center shrink-0">
                <BadgeIndianRupee className="w-4 h-4" />
              </div>
              <h4 className="font-extrabold text-sm sm:text-base text-slate-900">
                2. {vernacular.amountAndAudit.title[language]}
              </h4>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200">
              {labels.sourceLineVerified}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5 mb-2.5">
            <span className="text-[11px] font-bold px-2 py-1 rounded-md bg-slate-100 text-slate-900">
              {vernacular.amountAndAudit.billedLabel[language]}
            </span>
            <span className="text-[11px] font-bold px-2 py-1 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200">
              {vernacular.amountAndAudit.expectedLabel[language]}
            </span>
            <span className="text-[11px] font-bold px-2 py-1 rounded-md bg-red-50 text-red-700 border border-red-200">
              {vernacular.amountAndAudit.discrepancyLabel[language]}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
            {vernacular.amountAndAudit.summary[language]}
          </p>
        </div>

        {/* Card 3: Hard Deadline & Grace Window */}
        <div
          onClick={() =>
            onHighlightBbox(
              isCardActive(vernacular.deadlineAndGrace.bboxIds)
                ? []
                : vernacular.deadlineAndGrace.bboxIds
            )
          }
          className={`cursor-pointer bg-white rounded-2xl border-2 p-4 transition-colors shadow-sm ${
            isCardActive(vernacular.deadlineAndGrace.bboxIds)
              ? 'border-[#D97706] ring-2 ring-amber-500/15 shadow-md'
              : 'border-slate-200 hover:border-amber-300'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#D97706] text-white flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <h4 className="font-extrabold text-sm sm:text-base text-slate-900">
                3. {vernacular.deadlineAndGrace.title[language]}
              </h4>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
              {labels.sourceLineVerified}
            </span>
          </div>
          <div className="space-y-1.5 mb-2.5">
            <div className="text-xs bg-red-50 border border-red-200 rounded-lg px-2.5 py-1.5">
              <span className="font-bold text-red-900">
                {labels.hardDeadlineLabel}:{' '}
              </span>
              <span className="font-semibold text-red-700">
                {vernacular.deadlineAndGrace.hardDeadline[language]}
              </span>
            </div>
            <div className="text-xs bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5">
              <span className="font-bold text-emerald-900">
                {labels.graceWindowLabel}:{' '}
              </span>
              <span className="font-semibold text-emerald-800">
                {vernacular.deadlineAndGrace.graceWindow[language]}
              </span>
            </div>
          </div>
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
            {vernacular.deadlineAndGrace.summary[language]}
          </p>
        </div>

        {/* Card 4: Exact Next Action */}
        <div
          onClick={() =>
            onHighlightBbox(
              isCardActive(vernacular.exactNextAction.bboxIds)
                ? []
                : vernacular.exactNextAction.bboxIds
            )
          }
          className={`cursor-pointer bg-white rounded-2xl border-2 p-4 transition-colors shadow-sm ${
            isCardActive(vernacular.exactNextAction.bboxIds)
              ? 'border-[#059669] ring-2 ring-emerald-500/15 shadow-md'
              : 'border-slate-200 hover:border-emerald-300'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#059669] text-white flex items-center justify-center shrink-0">
                <Scale className="w-4 h-4" />
              </div>
              <h4 className="font-extrabold text-sm sm:text-base text-slate-900">
                4. {vernacular.exactNextAction.title[language]}
              </h4>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              {labels.sourceLineVerified}
            </span>
          </div>
          <p className="text-xs font-bold text-slate-700 mb-2">
            {vernacular.exactNextAction.summary[language]}
          </p>
          <ol className="space-y-1.5 mb-2.5">
            {vernacular.exactNextAction.steps[language].map((step, i) => (
              <li
                key={i}
                className="flex items-start gap-2 text-xs text-slate-800 leading-snug"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-[#059669] shrink-0 mt-0.5" />
                <span>{step}</span>
              </li>
            ))}
          </ol>
          <div className="text-[11px] font-bold text-slate-600 bg-slate-100 rounded-lg px-2.5 py-1.5">
            {labels.statutoryBasis}: {vernacular.exactNextAction.statutoryNote[language]}
          </div>
        </div>
      </div>
    </div>
  );
};
