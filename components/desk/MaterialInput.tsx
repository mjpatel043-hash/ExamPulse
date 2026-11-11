"use client";

import React, { useState } from "react";
import { GTU_SAMPLE_NOTES } from "@/lib/gtu-samples";
import { GTUSampleNote } from "@/lib/types";

interface MaterialInputProps {
  rawMaterial: string;
  onChangeMaterial: (text: string) => void;
  onSelectSample: (sample: GTUSampleNote) => void;
  isLoading?: boolean;
}

export const MaterialInput: React.FC<MaterialInputProps> = ({
  rawMaterial,
  onChangeMaterial,
  onSelectSample,
  isLoading,
}) => {
  const [activeTab, setActiveTab] = useState<"paste" | "upload" | "link">("paste");
  const [uploadedFileName, setUploadedFileName] = useState("");

  const wordCount = rawMaterial.trim() ? rawMaterial.trim().split(/\s+/).length : 0;
  const charCount = rawMaterial.length;

  const handleClearNotes = () => {
    onChangeMaterial("");
    setUploadedFileName("");
  };

  return (
    <div className="w-full">
      {/* Tabs */}
      <div className="flex items-center gap-2 mb-[-2px] relative z-10 pl-2">
        <button
          onClick={() => setActiveTab("paste")}
          className={`px-4 py-2 text-xs sm:text-sm font-mono font-bold rounded-t-md border-2 border-b-0 border-ink transition-all ${
            activeTab === "paste"
              ? "bg-paper-100 dark:bg-chalkboard-surface text-ink dark:text-chalkboard-white shadow-[0_-2px_0_rgba(0,0,0,0.1)]"
              : "bg-paper-300/80 dark:bg-chalkboard-border text-ink-faded dark:text-chalkboard-dim hover:bg-paper-200"
          }`}
        >
          📄 1. Paste Notes
        </button>

        <button
          onClick={() => setActiveTab("upload")}
          className={`px-4 py-2 text-xs sm:text-sm font-mono font-bold rounded-t-md border-2 border-b-0 border-ink transition-all ${
            activeTab === "upload"
              ? "bg-paper-100 dark:bg-chalkboard-surface text-ink dark:text-chalkboard-white shadow-[0_-2px_0_rgba(0,0,0,0.1)]"
              : "bg-paper-300/80 dark:bg-chalkboard-border text-ink-faded dark:text-chalkboard-dim hover:bg-paper-200"
          }`}
        >
          📑 2. Upload Document (Locked)
        </button>

        <button
          onClick={() => setActiveTab("link")}
          className={`px-4 py-2 text-xs sm:text-sm font-mono font-bold rounded-t-md border-2 border-b-0 border-ink transition-all ${
            activeTab === "link"
              ? "bg-paper-100 dark:bg-chalkboard-surface text-ink dark:text-chalkboard-white shadow-[0_-2px_0_rgba(0,0,0,0.1)]"
              : "bg-paper-300/80 dark:bg-chalkboard-border text-ink-faded dark:text-chalkboard-dim hover:bg-paper-200"
          }`}
        >
          🔗 3. Link (Locked)
        </button>
      </div>

      {/* Main Material Card */}
      <div className="relative border-2 border-ink dark:border-chalkboard-border bg-paper-100 dark:bg-chalkboard-surface rounded-b-md rounded-tr-md p-4 sm:p-5 shadow-hard transition-colors">
        {/* TAB 1: PASTE NOTES */}
        {activeTab === "paste" && (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <label className="font-serif text-lg font-bold text-ink dark:text-chalkboard-white flex items-center gap-2">
                <span>Your Study Material / Lecture Notes</span>
                <span className="text-xs font-mono font-normal text-ink-faded dark:text-chalkboard-dim">
                  ({wordCount} words / {charCount} chars)
                </span>
                {uploadedFileName && (
                  <span className="text-xs font-mono px-2 py-0.5 rounded bg-highlighter text-ink border border-ink/40">
                    📄 {uploadedFileName}
                  </span>
                )}
              </label>

              {rawMaterial.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearNotes}
                  className="text-xs font-mono text-redpen hover:underline"
                >
                  Clear Notes ✕
                </button>
              )}
            </div>

            <textarea
              value={rawMaterial}
              onChange={(e) => onChangeMaterial(e.target.value)}
              disabled={isLoading}
              rows={11}
              placeholder="Paste your syllabus, textbook chapter, lecture slides, or rough notes here...

Example:
CHAPTER 1: FUNDAMENTALS OF AI PRODUCTS
1.1 Introduction to AI products
1.2 Difference between AI tool and AI product: An AI tool performs an isolated task...
1.3 4 Core Components: Data, Model, Interface, Feedback loop..."
              className="w-full font-mono text-xs sm:text-sm leading-relaxed p-4 border-2 border-ink/80 dark:border-chalkboard-border bg-paper-50 dark:bg-chalkboard-bg text-ink dark:text-chalkboard-white rounded shadow-inner focus:outline-none focus:ring-2 focus:ring-redpen dark:focus:ring-chalkboard-yellow transition-all"
            />

            {/* Quick-Pick GTU Samples */}
            <div className="mt-4 pt-3 border-t border-dashed border-ink/30 dark:border-chalkboard-border">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono font-bold uppercase text-ink dark:text-chalkboard-dim flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-redpen animate-pulse"></span>
                  1-Click Load Syllabus & Notes:
                </span>
                <span className="text-[11px] font-hand text-redpen dark:text-chalkboard-yellow">
                  Tap any card to load!
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {GTU_SAMPLE_NOTES.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => {
                      setUploadedFileName("");
                      onSelectSample(sample);
                    }}
                    className="text-left p-2.5 rounded border border-ink/60 dark:border-chalkboard-border bg-paper-200/90 dark:bg-chalkboard-bg hover:bg-highlighter dark:hover:bg-chalkboard-border transition-all hover:scale-[1.02] shadow-hard-sm group"
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono text-ink-faded dark:text-chalkboard-dim mb-1">
                      <span>{sample.code}</span>
                      <span className="text-redpen font-bold">GTU</span>
                    </div>
                    <div className="font-serif font-bold text-sm text-ink dark:text-chalkboard-white group-hover:text-redpen-dark transition-colors line-clamp-1">
                      {sample.title}
                    </div>
                    <p className="text-[11px] font-sans text-ink-faded dark:text-chalkboard-dim line-clamp-2 mt-0.5 leading-snug">
                      {sample.summary}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: UPLOAD DOCUMENT (LOCKED — COMING SOON) */}
        {activeTab === "upload" && (
          <div className="py-8 px-4 text-center">
            <div className="max-w-md mx-auto relative border-2 border-dashed border-redpen/60 bg-redpen-light/30 dark:bg-chalkboard-bg p-6 rounded-md">
              <div className="rubber-stamp mb-3 rotate-[-3deg] text-xs">
                COMING SOON — LOCKED
              </div>
              <div className="text-4xl mb-2">📁</div>
              <h3 className="font-serif text-lg font-bold text-ink dark:text-chalkboard-white mb-2">
                Document File Upload (PDF, Word, PPT)
              </h3>
              <p className="text-xs font-sans text-ink-faded dark:text-chalkboard-dim mb-4 leading-relaxed">
                Direct file upload is currently locked for maintenance. Please paste your textbook notes, chapter text, or syllabus directly into <strong>Tab 1 (Paste Notes)</strong> for instant sprint revision!
              </p>
              <button
                type="button"
                onClick={() => setActiveTab("paste")}
                className="font-mono text-xs font-bold px-4 py-2.5 rounded border-2 border-ink bg-highlighter text-ink shadow-hard-sm hover:scale-105 active:scale-95 transition-all"
              >
                ← Go to 1. Paste Notes
              </button>
            </div>
          </div>
        )}

        {/* TAB 3: LINK INPUT (DISABLED "COMING SOON" CARD) */}
        {activeTab === "link" && (
          <div className="py-8 px-4 text-center">
            <div className="max-w-md mx-auto relative border-2 border-dashed border-redpen/60 bg-redpen-light/30 dark:bg-chalkboard-bg p-6 rounded-md">
              <div className="rubber-stamp mb-3 rotate-[-4deg] text-xs">
                COMING SOON — LOCKED
              </div>
              <h3 className="font-serif text-lg font-bold text-ink dark:text-chalkboard-white mb-2">
                Web Link / Notion Sync
              </h3>
              <p className="text-xs font-sans text-ink-faded dark:text-chalkboard-dim mb-4 leading-relaxed">
                Exam is in hours! Don&apos;t get distracted browsing open websites. Paste your notes or syllabus text in Tab 1 (Paste Notes) to keep your sprint laser-focused.
              </p>
              <div className="opacity-40 pointer-events-none flex gap-2">
                <input
                  type="text"
                  disabled
                  placeholder="https://gtu-notes.ac.in/unit3.html"
                  className="w-full text-xs font-mono p-2 border border-ink/40 rounded bg-paper-200"
                />
                <button disabled className="text-xs font-mono px-3 py-2 bg-ink/20 rounded">
                  Fetch
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
