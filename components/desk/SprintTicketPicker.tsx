"use client";

import React, { useState } from "react";
import { SprintDuration } from "@/lib/types";

interface SprintTicketPickerProps {
  selectedDuration: SprintDuration;
  onSelectDuration: (duration: SprintDuration) => void;
  syllabusOrMarks: string;
  onChangeSyllabus: (val: string) => void;
  onStartSprint: () => void;
  isLoading: boolean;
  disabled?: boolean;
}

export const SprintTicketPicker: React.FC<SprintTicketPickerProps> = ({
  selectedDuration,
  onSelectDuration,
  syllabusOrMarks,
  onChangeSyllabus,
  onStartSprint,
  isLoading,
  disabled,
}) => {
  const [showSyllabusBox, setShowSyllabusBox] = useState(false);

  const tickets: {
    duration: SprintDuration;
    title: string;
    tagline: string;
    coverage: string;
    mcqCount: string;
    badge: string;
  }[] = [
    {
      duration: 15,
      title: "15 MIN CRASH",
      tagline: "Essential Pass Pack",
      coverage: "Top 4–5 Core High-Yield Topics + Reality Checks",
      mcqCount: "4–5 Rapid MCQs",
      badge: "MUST-PASS PACK",
    },
    {
      duration: 30,
      title: "30 MIN POWER",
      tagline: "Recommended pace",
      coverage: "6–8 Core topics, code snippets & mnemonics",
      mcqCount: "7–8 Source MCQs",
      badge: "MOST POPULAR",
    },
    {
      duration: 60,
      title: "1 HOUR DEEP",
      tagline: "Full night study session",
      coverage: "Complete chapter breakdown & GTU 7-markers",
      mcqCount: "10–12 Deep MCQs",
      badge: "FULL COVERAGE",
    },
  ];

  return (
    <div className="w-full mt-6">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-ink dark:text-chalkboard-white flex items-center gap-2">
            <span>Pick Your Sprint Window</span>
          </h2>
          <p className="text-xs font-sans text-ink-faded dark:text-chalkboard-dim">
            Tear off a revision ticket. The AI trims content to fit your available time.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowSyllabusBox(!showSyllabusBox)}
          className="text-xs font-mono text-pencilblue dark:text-chalkboard-yellow underline font-medium hover:opacity-80"
        >
          {showSyllabusBox ? "✕ Hide Marks Box" : "+ Add Marks / Syllabus Weight"}
        </button>
      </div>

      {/* Chunky Tear-Off Tickets */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4" role="radiogroup" aria-label="Sprint Duration">
        {tickets.map((t) => {
          const isSelected = selectedDuration === t.duration;
          return (
            <div
              key={t.duration}
              role="radio"
              aria-checked={isSelected}
              tabIndex={0}
              onClick={() => onSelectDuration(t.duration)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectDuration(t.duration);
                }
              }}
              className={`relative cursor-pointer rounded border-2 transition-all select-none p-4 flex flex-col justify-between ${
                isSelected
                  ? "border-ink bg-highlighter text-ink shadow-hard-lg scale-[1.02] rotate-[-0.5deg] dark:bg-[#223530] dark:border-chalkboard-yellow dark:text-chalkboard-white dark:ring-2 dark:ring-chalkboard-yellow/80"
                  : "border-ink/60 bg-paper-100 dark:bg-chalkboard-surface text-ink dark:text-chalkboard-white shadow-hard hover:scale-[1.01] opacity-90 hover:opacity-100 dark:border-chalkboard-border"
              }`}
            >
              {/* Ticket Perforation Notch (left and right cutouts) */}
              <div className="absolute top-1/2 -left-2.5 -translate-y-1/2 w-4 h-4 rounded-full bg-paper-200 dark:bg-chalkboard-bg border-r-2 border-ink dark:border-chalkboard-border"></div>
              <div className="absolute top-1/2 -right-2.5 -translate-y-1/2 w-4 h-4 rounded-full bg-paper-200 dark:bg-chalkboard-bg border-l-2 border-ink dark:border-chalkboard-border"></div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span
                    className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded border font-bold ${
                      isSelected
                        ? "bg-ink text-paper-50 dark:bg-chalkboard-yellow dark:text-ink dark:border-chalkboard-yellow"
                        : "bg-paper-200 dark:bg-chalkboard-border text-ink dark:text-chalkboard-dim border-ink/40"
                    }`}
                  >
                    {t.badge}
                  </span>
                  <span
                    className={`font-mono text-xs font-black ${
                      isSelected
                        ? "text-redpen dark:text-chalkboard-yellow"
                        : "text-redpen dark:text-chalkboard-dim"
                    }`}
                  >
                    {t.duration}m Sprint
                  </span>
                </div>

                <div
                  className={`font-serif text-2xl font-black tracking-tight mb-1 ${
                    isSelected
                      ? "text-ink dark:text-chalkboard-yellow"
                      : "text-ink dark:text-chalkboard-white"
                  }`}
                >
                  {t.title}
                </div>

                <p
                  className={`text-xs font-sans mb-3 ${
                    isSelected
                      ? "text-ink-faded dark:text-chalkboard-white/80"
                      : "text-ink-faded dark:text-chalkboard-dim"
                  }`}
                >
                  {t.tagline}
                </p>

                <div
                  className={`border-t border-dashed pt-2 text-xs space-y-1 ${
                    isSelected
                      ? "border-ink/40 dark:border-chalkboard-yellow/40"
                      : "border-ink/30 dark:border-chalkboard-border"
                  }`}
                >
                  <div
                    className={`font-mono text-[11px] flex items-center gap-1.5 ${
                      isSelected
                        ? "text-ink font-semibold dark:text-chalkboard-white"
                        : "text-ink dark:text-chalkboard-white"
                    }`}
                  >
                    <span>📌</span>
                    <span>{t.coverage}</span>
                  </div>
                  <div
                    className={`font-mono text-[11px] flex items-center gap-1.5 ${
                      isSelected
                        ? "text-ink font-semibold dark:text-chalkboard-white"
                        : "text-ink dark:text-chalkboard-white"
                    }`}
                  >
                    <span>❓</span>
                    <span>{t.mcqCount}</span>
                  </div>
                </div>
              </div>

              {/* Radio Indicator */}
              <div
                className={`mt-4 pt-2 border-t flex items-center justify-between ${
                  isSelected
                    ? "border-ink/30 dark:border-chalkboard-yellow/30"
                    : "border-ink/20 dark:border-chalkboard-border"
                }`}
              >
                <span
                  className={`text-[11px] font-hand ${
                    isSelected
                      ? "text-ink font-bold dark:text-chalkboard-yellow"
                      : "text-ink-faded dark:text-chalkboard-dim"
                  }`}
                >
                  {isSelected ? "✓ Selected Ticket" : "Tear to Revise"}
                </span>
                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center font-bold text-xs ${
                    isSelected
                      ? "bg-redpen text-white border-redpen dark:bg-chalkboard-yellow dark:text-ink dark:border-chalkboard-yellow"
                      : "bg-transparent border-ink dark:border-chalkboard-dim"
                  }`}
                >
                  {isSelected && "✓"}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Optional Syllabus / Marks Distribution Drawer */}
      {showSyllabusBox && (
        <div className="mt-4 p-4 border-2 border-dashed border-pencilblue/70 dark:border-chalkboard-yellow/70 bg-pencilblue-light/30 dark:bg-chalkboard-surface rounded-md">
          <label className="block font-serif text-sm font-bold text-ink dark:text-chalkboard-white mb-1">
            Optional: Paste Syllabus or Chapter Marks Distribution
          </label>
          <p className="text-xs font-sans text-ink-faded dark:text-chalkboard-dim mb-2">
            The AI engine will prioritize and rank the topics that carry the highest marks in your GTU exam!
          </p>
          <textarea
            value={syllabusOrMarks}
            onChange={(e) => onChangeSyllabus(e.target.value)}
            rows={2}
            placeholder="e.g. Unit 3 (Deadlocks) = 7 marks guaranteed, Unit 2 (Scheduling) = 7 marks numerical, Unit 1 = 3 marks"
            className="w-full font-mono text-xs p-2.5 border border-ink/50 dark:border-chalkboard-border bg-paper-50 dark:bg-chalkboard-bg text-ink dark:text-chalkboard-white rounded focus:outline-none focus:ring-1 focus:ring-pencilblue"
          />
        </div>
      )}

      {/* Launch Sprint Action Button */}
      <div className="mt-6 text-center">
        <button
          type="button"
          onClick={onStartSprint}
          disabled={isLoading || disabled}
          className={`w-full sm:w-auto min-w-[320px] font-serif text-lg sm:text-xl font-bold py-3.5 px-8 rounded-md border-3 border-ink shadow-hard-lg transition-all ${
            isLoading || disabled
              ? "bg-paper-300 text-ink-faded cursor-not-allowed border-ink/40 dark:bg-chalkboard-border dark:text-chalkboard-dim"
              : "bg-redpen text-white hover:bg-redpen-dark dark:bg-redpen dark:hover:bg-redpen-dark active:translate-x-1 active:translate-y-1 active:shadow-hard-sm"
          }`}
        >
          {isLoading ? (
            <span className="flex items-center justify-center gap-3">
              <span className="w-5 h-5 border-3 border-white border-t-transparent rounded-full animate-spin"></span>
              <span>Drafting Your Revision Session...</span>
            </span>
          ) : (
            <span>🚀 Start {selectedDuration}-Min Revision Sprint →</span>
          )}
        </button>
        <p className="text-xs font-hand text-ink-faded dark:text-chalkboard-dim mt-2">
          Strictly grounded in your notes • Timed countdown • Zero fluff
        </p>
      </div>
    </div>
  );
};
