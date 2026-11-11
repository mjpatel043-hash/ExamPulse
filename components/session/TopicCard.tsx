"use client";

import React, { useState, useEffect } from "react";
import { RevisionTopic } from "@/lib/types";
import { speakTopic, stopSpeaking } from "@/lib/audio";

interface TopicCardProps {
  topic: RevisionTopic;
  index: number;
  totalTopics: number;
  onToggleMastered?: (id: string) => void;
}

export const TopicCard: React.FC<TopicCardProps> = ({
  topic,
  index,
  totalTopics,
  onToggleMastered,
}) => {
  const [showSource, setShowSource] = useState(false);
  const [isMastered, setIsMastered] = useState(topic.isMastered || false);
  const [isSpeakingThis, setIsSpeakingThis] = useState(false);

  // Subtle rotation to simulate physical index cards placed on a study desk
  const rotationDegrees = index % 3 === 0 ? "-1deg" : index % 3 === 1 ? "1.2deg" : "-0.5deg";

  const handleToggle = () => {
    const updated = !isMastered;
    setIsMastered(updated);
    if (onToggleMastered) onToggleMastered(topic.id);
  };

  const handleSpeak = () => {
    if (isSpeakingThis) {
      stopSpeaking();
      setIsSpeakingThis(false);
    } else {
      setIsSpeakingThis(true);
      const examplesSpeech = topic.examples && topic.examples.length > 0 ? "Examples include: " + topic.examples.join(". ") : "";
      speakTopic(
        topic.topic,
        topic.definition + (examplesSpeech ? ". " + examplesSpeech : ""),
        topic.remember_this,
        topic.reality_check,
        () => setIsSpeakingThis(false)
      );
    }
  };

  // Stop audio if unmounting or switching and keep isMastered synced
  useEffect(() => {
    setIsMastered(topic.isMastered || false);
  }, [topic.isMastered]);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, [topic.id]);

  return (
    <div
      style={{ transform: `rotate(${rotationDegrees})` }}
      className={`relative border-2 border-ink dark:border-chalkboard-border bg-paper-50 dark:bg-chalkboard-surface rounded-md p-5 sm:p-7 shadow-hard-lg transition-all washi-tape animate-deal mb-6 print-page-break ${
        isMastered ? "ring-2 ring-pencilblue/50 dark:ring-chalkboard-yellow/70" : ""
      }`}
    >
      {/* Card Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pt-1">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-paper-200 dark:bg-chalkboard-border text-ink dark:text-chalkboard-dim border border-ink/30">
            Card {index + 1} of {totalTopics}
          </span>
          {topic.gtuYieldLabel && (
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-redpen-light text-redpen dark:bg-redpen/20 dark:text-chalkboard-red border border-redpen/40">
              ★ {topic.gtuYieldLabel}
            </span>
          )}
        </div>

        {/* Audio Teacher Voice & Mastered Buttons */}
        <div className="flex items-center gap-2 no-print">
          <button
            type="button"
            onClick={handleSpeak}
            title="Read out loud with teacher voice"
            className={`flex items-center gap-1.5 text-xs font-mono font-bold px-2.5 py-1 rounded border transition-all ${
              isSpeakingThis
                ? "bg-redpen text-white border-redpen animate-pulse"
                : "bg-paper-200 dark:bg-chalkboard-bg text-ink dark:text-chalkboard-white border-ink/40 hover:bg-paper-300"
            }`}
          >
            <span>{isSpeakingThis ? "⏹ Stop" : "🔊 Listen"}</span>
          </button>

          <button
            type="button"
            onClick={handleToggle}
            className={`flex items-center gap-1.5 text-xs font-mono font-bold px-3 py-1 rounded border transition-all ${
              isMastered
                ? "bg-ink text-white border-ink dark:bg-chalkboard-yellow dark:text-ink dark:border-chalkboard-yellow"
                : "bg-paper-200 dark:bg-chalkboard-bg text-ink-faded dark:text-chalkboard-dim border-ink/40 hover:text-ink hover:border-ink dark:hover:text-chalkboard-white"
            }`}
          >
            <span>{isMastered ? "✓ Mastered" : "Mark Mastered"}</span>
          </button>
        </div>
      </div>

      {/* Topic Title with Hand-drawn Underline */}
      <div className="mb-4">
        <h2 className="font-serif text-2xl sm:text-3xl font-extrabold text-ink dark:text-chalkboard-white tracking-tight leading-tight">
          {topic.topic}
        </h2>
        {/* Hand-drawn SVG scribble underline */}
        <svg
          className="w-52 h-3 text-redpen dark:text-chalkboard-yellow mt-1 no-print"
          viewBox="0 0 200 12"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M2 9C50 3 150 2 198 8"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* 1. Complete Definition & Direct Exam Answer */}
      <div className="mb-4 p-3.5 rounded bg-highlighter/30 dark:bg-chalkboard-bg border-l-4 border-highlighter-vibrant dark:border-chalkboard-yellow">
        <span className="text-[10px] font-mono uppercase font-bold text-ink-faded dark:text-chalkboard-yellow block mb-1">
          📖 Complete Answer & Definition
        </span>
        <p className="font-sans text-sm sm:text-base font-medium text-ink dark:text-chalkboard-white leading-relaxed whitespace-pre-line">
          {topic.definition}
        </p>
      </div>

      {/* 2. Visual Architecture & Workflow Diagram */}
      {topic.diagram && (
        <div className="mb-4">
          <div className="flex items-center justify-between text-[10px] font-mono uppercase font-bold text-ink-faded dark:text-chalkboard-dim mb-1.5">
            <span className="flex items-center gap-1.5">
              <span>📊</span>
              <span>Architecture & Process Diagram</span>
            </span>
            <span className="text-[10px] lowercase text-ink-faded dark:text-chalkboard-dim">visual structure</span>
          </div>
          <pre className="font-mono text-xs sm:text-[13px] leading-snug p-4 rounded-md border-2 border-ink dark:border-chalkboard-border bg-[#181614] text-[#fbf8f0] dark:bg-[#101211] dark:text-chalkboard-yellow overflow-x-auto shadow-inner select-all">
            <code>{topic.diagram}</code>
          </pre>
        </div>
      )}

      {/* 3. Concrete Real-World Examples & Applications */}
      {topic.examples && topic.examples.length > 0 && (
        <div className="mb-4 p-3.5 rounded-md border-2 border-dashed border-ink/40 dark:border-chalkboard-border bg-paper-100/90 dark:bg-chalkboard-bg shadow-sm">
          <div className="flex items-center gap-1.5 mb-2">
            <span className="text-sm">📌</span>
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-ink dark:text-chalkboard-yellow">
              Real-World Examples & Applications
            </span>
          </div>
          <ul className="space-y-1.5">
            {topic.examples.map((ex, i) => (
              <li
                key={i}
                className="text-xs sm:text-sm font-sans text-ink dark:text-chalkboard-white flex items-start gap-2 leading-relaxed"
              >
                <span className="text-pencilblue dark:text-chalkboard-yellow font-bold mt-0.5 shrink-0">
                  ★
                </span>
                <span>{ex}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 4. Key Revision / Marking Scheme Points */}
      <div className="mb-4">
        <span className="text-[10px] font-mono uppercase font-bold text-ink-faded dark:text-chalkboard-dim block mb-1.5">
          Exam Cheat Points (Full Marks Checklist)
        </span>
        <ul className="space-y-1.5">
          {topic.key_points.map((pt, i) => (
            <li
              key={i}
              className="text-xs sm:text-sm font-sans text-ink dark:text-chalkboard-white flex items-start gap-2 leading-snug"
            >
              <span className="text-redpen dark:text-chalkboard-yellow font-bold mt-0.5 flex-shrink-0">
                ▸
              </span>
              <span>{pt}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* 5. Formula or Working Code Snippet (if present) */}
      {topic.formula_or_code && (
        <div className="mb-4">
          <div className="flex items-center justify-between text-[10px] font-mono uppercase font-bold text-ink-faded dark:text-chalkboard-dim mb-1">
            <span>Formula / Code Snippet</span>
            <span className="text-[10px] lowercase text-ink-faded dark:text-chalkboard-dim">syntax / snippet</span>
          </div>
          <pre className="font-mono text-xs p-3.5 rounded border border-ink/80 dark:border-chalkboard-border bg-[#1e1c1a] text-[#f8f6f0] overflow-x-auto leading-relaxed shadow-inner">
            <code>{topic.formula_or_code}</code>
          </pre>
        </div>
      )}

      {/* 6. "Remember This" Line (Highlighter Stripe / Memory Trick) */}
      {topic.remember_this && (
        <div className="mb-4 p-3 rounded border-2 border-dashed border-ink/40 dark:border-chalkboard-yellow/40 bg-highlighter/60 dark:bg-chalkboard-bg/80">
          <div className="flex items-center gap-1.5 mb-1">
            <span className="text-sm">💡</span>
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink dark:text-chalkboard-yellow">
              Remember This (Memory Trick)
            </span>
          </div>
          <p className="font-hand text-base sm:text-lg text-ink dark:text-chalkboard-white leading-snug">
            {topic.remember_this}
          </p>
        </div>
      )}

      {/* 7. Real-World Reality Check (Software Engineering Insight) */}
      {topic.reality_check && (
        <div className="mb-4 p-3 rounded border-2 border-pencilblue/50 dark:border-blue-400/40 bg-pencilblue-light/40 dark:bg-chalkboard-bg">
          <div className="flex items-center gap-1.5 mb-1">
            <span className="text-sm">🌐</span>
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-pencilblue-dark dark:text-blue-300">
              Real-World Reality Check
            </span>
          </div>
          <p className="text-xs sm:text-sm font-sans text-ink dark:text-chalkboard-white leading-relaxed">
            {topic.reality_check}
          </p>
        </div>
      )}

      {/* 8. Exam Tip (Teacher Red Pen Note) */}
      {topic.exam_tip && (
        <div className="mb-4 p-2.5 rounded bg-redpen-light/50 dark:bg-redpen/10 border-l-4 border-redpen dark:border-chalkboard-red">
          <div className="flex items-center gap-1.5 text-redpen dark:text-chalkboard-red font-mono text-[11px] font-bold uppercase">
            <span>✍️</span>
            <span>Teacher&apos;s Exam Tip:</span>
          </div>
          <p className="text-xs sm:text-sm font-sans text-redpen-dark dark:text-chalkboard-white font-medium mt-0.5 leading-relaxed whitespace-pre-line">
            {topic.exam_tip}
          </p>
        </div>
      )}

      {/* 9. Exact Source Quote Grounding Toggle */}
      <div className="pt-2 border-t border-dashed border-ink/20 dark:border-chalkboard-border flex items-center justify-between no-print">
        <button
          type="button"
          onClick={() => setShowSource(!showSource)}
          className="text-[11px] font-mono text-pencilblue dark:text-chalkboard-yellow hover:underline flex items-center gap-1"
        >
          <span>{showSource ? "▼ Hide" : "▶ View"} Source Verification</span>
        </button>

        <span className="text-[10px] font-mono text-ink-faded dark:text-chalkboard-dim">
          Ground truth from your notes
        </span>
      </div>

      {showSource && (
        <div className="mt-2 p-2.5 rounded bg-paper-200 dark:bg-chalkboard-bg border border-ink/30 dark:border-chalkboard-border text-xs font-mono text-ink-faded dark:text-chalkboard-dim italic no-print">
          &ldquo;{topic.source_quote}&rdquo;
        </div>
      )}
    </div>
  );
};
