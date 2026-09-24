"use client";

import React, { useState, useRef } from "react";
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
  const [fileUploading, setFileUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [uploadSuccess, setUploadSuccess] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const wordCount = rawMaterial.trim() ? rawMaterial.trim().split(/\s+/).length : 0;
  const charCount = rawMaterial.length;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileUploading(true);
    setUploadError("");
    setUploadSuccess("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/pdf-extract", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to extract text from document");
      }

      onChangeMaterial(data.extractedText);
      setUploadSuccess(`Extracted ${data.wordCount} words from "${file.name}"!`);
      // Switch back to editor tab so student sees their notes!
      setTimeout(() => {
        setActiveTab("paste");
      }, 700);
    } catch (err: any) {
      setUploadError(err.message || "Failed to parse file");
    } finally {
      setFileUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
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
          📑 2. Upload Document (PDF, Word, PPT)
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
              </label>

              {rawMaterial.length > 0 && (
                <button
                  type="button"
                  onClick={() => onChangeMaterial("")}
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

            {/* Quick-Pick GTU Samples (including user's Mid-Sem AI Product Design Syllabus) */}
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
                    onClick={() => onSelectSample(sample)}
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

        {/* TAB 2: UNIVERSAL DOCUMENT UPLOAD (PDF, PPT, WORD, DOCX) */}
        {activeTab === "upload" && (
          <div className="py-6 px-4">
            <div className="max-w-xl mx-auto text-center border-2 border-dashed border-ink/60 dark:border-chalkboard-border p-6 rounded-md bg-paper-50 dark:bg-chalkboard-bg">
              <div className="text-4xl mb-2">📁</div>
              <h3 className="font-serif text-lg sm:text-xl font-bold text-ink dark:text-chalkboard-white mb-1">
                Upload Any College Study File
              </h3>
              <p className="text-xs font-sans text-ink-faded dark:text-chalkboard-dim mb-4 leading-relaxed max-w-md mx-auto">
                Read files just like ChatGPT: supports <strong>PDF (.pdf)</strong>, <strong>PowerPoint (.pptx, .ppt)</strong>, <strong>Word (.docx, .doc)</strong>, and <strong>Text (.txt, .md)</strong>.
              </p>

              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.pptx,.ppt,.doc,.txt,.md,.rtf"
                onChange={handleFileUpload}
                disabled={fileUploading}
                className="hidden"
                id="doc-upload-input"
              />

              <label
                htmlFor="doc-upload-input"
                className={`inline-flex items-center gap-2 cursor-pointer font-mono text-xs font-bold px-5 py-3 rounded border-2 border-ink dark:border-chalkboard-border shadow-hard transition-all ${
                  fileUploading
                    ? "bg-paper-300 text-ink-faded cursor-wait"
                    : "bg-highlighter text-ink hover:scale-105 active:scale-95"
                }`}
              >
                {fileUploading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-3.5 h-3.5 border-2 border-ink border-t-transparent rounded-full animate-spin"></span>
                    <span>Reading & Decompressing Document...</span>
                  </span>
                ) : (
                  <span>Choose PDF / Word / PPT File →</span>
                )}
              </label>

              <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-[11px] font-mono text-ink-faded dark:text-chalkboard-dim">
                <span className="px-2 py-0.5 rounded bg-paper-200 dark:bg-chalkboard-surface border border-ink/30">
                  .PDF (Chrome & Handouts)
                </span>
                <span className="px-2 py-0.5 rounded bg-paper-200 dark:bg-chalkboard-surface border border-ink/30">
                  .PPTX (Slides)
                </span>
                <span className="px-2 py-0.5 rounded bg-paper-200 dark:bg-chalkboard-surface border border-ink/30">
                  .DOCX (Word)
                </span>
              </div>

              {uploadSuccess && (
                <div className="mt-3 p-2.5 text-xs font-mono text-ink bg-highlighter border border-ink rounded">
                  ✓ {uploadSuccess}
                </div>
              )}

              {uploadError && (
                <div className="mt-3 p-2.5 text-xs font-mono text-redpen bg-redpen-light border border-redpen rounded text-left">
                  ⚠️ {uploadError}
                </div>
              )}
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
                Exam is in hours! Don&apos;t get distracted browsing open websites. Upload your PDF, PPT, or Word document above to keep your sprint laser-focused.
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
