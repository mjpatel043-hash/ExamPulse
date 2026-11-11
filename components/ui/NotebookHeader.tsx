"use client";

import React, { useState, useEffect } from "react";
import { getStoredApiKey, setStoredApiKey } from "@/lib/storage";

interface NotebookHeaderProps {
  theme: "notebook" | "chalkboard";
  onToggleTheme: () => void;
  onResetDesk: () => void;
  onGoHome?: () => void;
  hasActiveSession: boolean;
  onOpenSettings?: () => void;
}

export const NotebookHeader: React.FC<NotebookHeaderProps> = ({
  theme,
  onToggleTheme,
  onResetDesk,
  onGoHome,
  hasActiveSession,
}) => {
  const [showSettings, setShowSettings] = useState(false);
  const [showPhoneModal, setShowPhoneModal] = useState(false);
  const [copiedPublic, setCopiedPublic] = useState(false);
  const [copiedLocal, setCopiedLocal] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [savedKeyMsg, setSavedKeyMsg] = useState("");
  const [currentOrigin, setCurrentOrigin] = useState("https://exampulse-ten.vercel.app");

  useEffect(() => {
    if (typeof window !== "undefined" && window.location?.origin) {
      setCurrentOrigin(window.location.origin);
    }
  }, []);

  useEffect(() => {
    if (!showPhoneModal && !showSettings) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowPhoneModal(false);
        setShowSettings(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showPhoneModal, showSettings]);

  const isLocalOrigin = /^https?:\/\/(localhost|127\.0\.0\.1|192\.168\.|10\.|172\.)/i.test(
    currentOrigin
  );
  const publicUrl = isLocalOrigin ? "https://exampulse-ten.vercel.app" : currentOrigin;
  const localUrl = currentOrigin;

  const handleOpenSettings = () => {
    const existing = getStoredApiKey() || "";
    setApiKeyInput(existing);
    setShowSettings(true);
    setSavedKeyMsg("");
  };

  const handleSaveKey = () => {
    setStoredApiKey(apiKeyInput);
    setSavedKeyMsg("Saved to local browser storage!");
    setTimeout(() => {
      setShowSettings(false);
      setSavedKeyMsg("");
    }, 1200);
  };

  const handleCopy = (url: string, isPublic: boolean) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(url)
        .then(() => {
          if (isPublic) {
            setCopiedPublic(true);
            setTimeout(() => setCopiedPublic(false), 2000);
          } else {
            setCopiedLocal(true);
            setTimeout(() => setCopiedLocal(false), 2000);
          }
        })
        .catch(() => {});
    }
  };

  return (
    <header className="relative border-b-2 border-ink/80 bg-paper-100/90 dark:bg-chalkboard-surface/90 backdrop-blur-sm z-30 transition-colors no-print">
      <div className="max-w-5xl mx-auto px-4 py-3 sm:py-4 flex flex-wrap items-center justify-between gap-3">
        {/* Brand / Logo */}
        <div
          className="flex items-center gap-2 sm:gap-3 cursor-pointer"
          onClick={onGoHome || onResetDesk}
        >
          <div className="w-10 h-10 rounded-sm bg-highlighter flex items-center justify-center border-2 border-ink shadow-hard-sm text-xl font-mono font-bold rotate-[-2deg]">
            📝
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-serif text-2xl sm:text-3xl font-extrabold tracking-tight text-ink dark:text-chalkboard-white leading-none">
                EXAMPULSE
              </h1>
              <span className="hidden sm:inline-block text-[11px] font-mono uppercase px-2 py-0.5 bg-paper-300 dark:bg-chalkboard-border text-ink dark:text-chalkboard-dim border border-ink/40 rounded">
                Sem 4/5 Desk
              </span>
            </div>
            <p className="text-xs font-hand text-redpen dark:text-chalkboard-yellow mt-0.5 tracking-wide">
              The Night-Before Exam Revision Sprint • GTU Diploma IT
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {/* Phone Link Modal Trigger */}
          <button
            onClick={() => setShowPhoneModal(true)}
            title="Open on your phone"
            className="text-xs font-mono font-bold px-3 py-1.5 rounded border border-ink/60 bg-paper-200 dark:bg-chalkboard-surface text-ink dark:text-chalkboard-yellow hover:bg-paper-300 transition-colors shadow-hard-sm flex items-center gap-1.5"
          >
            <span>📱</span>
            <span>Phone Link</span>
          </button>

          {hasActiveSession && (
            <button
              onClick={onResetDesk}
              title="Reset Desk / Start New Sprint"
              className="text-xs font-mono px-3 py-1.5 rounded border border-ink/60 bg-paper-200 dark:bg-chalkboard-border text-ink dark:text-chalkboard-white hover:bg-paper-300 transition-colors shadow-hard-sm"
            >
              ← New Notes
            </button>
          )}

          {/* Settings / API Key */}
          <button
            onClick={handleOpenSettings}
            title="Desk Settings / Gemini Key"
            className="text-xs font-mono px-2.5 py-1.5 rounded border border-ink/60 bg-paper-200 dark:bg-chalkboard-surface text-ink dark:text-chalkboard-dim hover:text-ink hover:border-ink transition-colors"
          >
            ⚙️ Key
          </button>

          {/* Theme Switcher: Notebook ☀️ / Chalkboard 🌙 */}
          <button
            onClick={onToggleTheme}
            className="flex items-center gap-1.5 text-xs font-mono font-bold px-3 py-1.5 rounded border-2 border-ink dark:border-chalkboard-border bg-highlighter dark:bg-chalkboard-surface text-ink dark:text-chalkboard-yellow shadow-hard-sm hover:scale-105 active:scale-95 transition-all"
            title="Toggle Notebook / Chalkboard Night Mode"
          >
            {theme === "notebook" ? (
              <>
                <span>🌙</span>
                <span className="hidden sm:inline">Chalkboard</span>
              </>
            ) : (
              <>
                <span>☀️</span>
                <span className="hidden sm:inline">Notebook</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Phone Link Modal */}
      {showPhoneModal && (
        <div
          className="fixed inset-0 bg-ink/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-deal"
          onClick={() => setShowPhoneModal(false)}
        >
          <div
            className="bg-paper-100 dark:bg-chalkboard-surface border-2 border-ink dark:border-chalkboard-border p-6 rounded-md shadow-hard max-w-md w-full relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-serif text-xl font-bold text-ink dark:text-chalkboard-white flex items-center gap-2">
                <span>📱</span>
                <span>Open on Your Mobile Phone</span>
              </h3>
              <button
                onClick={() => setShowPhoneModal(false)}
                className="text-xs font-mono text-ink-faded hover:text-ink"
              >
                ✕
              </button>
            </div>

            {/* Public Cloud Link (Works anywhere, 4G/5G, no Wi-Fi needed) */}
            <div className="mb-3.5">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] font-mono font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                  🌐 Public Cloud Link (Anywhere / Mobile Data)
                </span>
                <span className="text-[9px] font-mono uppercase bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-500 font-bold">
                  Recommended
                </span>
              </div>
              <div className="p-2.5 rounded border-2 border-emerald-600 bg-emerald-50/80 dark:bg-chalkboard-bg flex items-center justify-between gap-2 shadow-hard-sm">
                <a
                  href={publicUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono text-xs font-bold text-emerald-900 dark:text-emerald-300 underline truncate max-w-[220px] sm:max-w-none"
                >
                  {publicUrl}
                </a>
                <button
                  onClick={() => handleCopy(publicUrl, true)}
                  className="shrink-0 font-mono text-xs font-bold px-3 py-1 rounded border-2 border-ink bg-highlighter text-ink shadow-hard-sm hover:scale-105 active:scale-95"
                >
                  {copiedPublic ? "✓ Copied!" : "Copy"}
                </button>
              </div>
            </div>

            {/* Local Wi-Fi Link Box */}
            <div className="mb-3">
              <span className="text-[11px] font-mono text-ink-faded dark:text-chalkboard-dim block mb-1">
                🏠 Same Wi-Fi Link (Local Network):
              </span>
              <div className="p-2 rounded border border-dashed border-ink/40 dark:border-chalkboard-border bg-paper-200/50 dark:bg-chalkboard-bg flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-ink dark:text-chalkboard-white select-all">
                  {localUrl}
                </span>
                <button
                  onClick={() => handleCopy(localUrl, false)}
                  className="shrink-0 font-mono text-[11px] font-bold px-2 py-1 rounded border border-ink/60 bg-paper-100 dark:bg-chalkboard-surface text-ink dark:text-chalkboard-yellow hover:bg-paper-200"
                >
                  {copiedLocal ? "✓ Copied!" : "Copy"}
                </button>
              </div>
            </div>

            <p className="text-[11px] font-hand text-redpen dark:text-chalkboard-yellow mb-4">
              Tip: You can swipe left/right on your phone screen to flip cards with your thumb!
            </p>

            <div className="flex justify-end">
              <button
                onClick={() => setShowPhoneModal(false)}
                className="text-xs font-mono font-bold px-4 py-2 border-2 border-ink bg-highlighter text-ink rounded shadow-hard-sm hover:scale-105 active:scale-95"
              >
                Got It! 👍
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {showSettings && (
        <div
          className="fixed inset-0 bg-ink/40 backdrop-blur-xs flex items-center justify-center p-4 z-50"
          onClick={() => setShowSettings(false)}
        >
          <div
            className="bg-paper-100 dark:bg-chalkboard-surface border-2 border-ink dark:border-chalkboard-border p-6 rounded-md shadow-hard max-w-md w-full relative"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-serif text-xl font-bold text-ink dark:text-chalkboard-white mb-2">
              Desk Settings & Optional API Key
            </h3>
            <p className="text-xs font-sans text-ink-faded dark:text-chalkboard-dim mb-4 leading-relaxed">
              ExamPulse works out-of-the-box with our high-speed built-in syllabus and textbook extraction engine. You do not need any external account or key. If you have a custom key you wish to connect, you can enter it below.
            </p>

            <input
              type="password"
              value={apiKeyInput}
              onChange={(e) => setApiKeyInput(e.target.value)}
              placeholder="AIzaSy..."
              className="w-full font-mono text-xs p-2.5 border-2 border-ink dark:border-chalkboard-border bg-paper-50 dark:bg-chalkboard-bg text-ink dark:text-chalkboard-white rounded mb-3 focus:outline-none focus:ring-2 focus:ring-redpen"
            />

            {savedKeyMsg && (
              <p className="text-xs font-hand text-redpen dark:text-chalkboard-yellow mb-3">
                ✓ {savedKeyMsg}
              </p>
            )}

            <div className="flex justify-end gap-2 mt-2">
              <button
                onClick={() => setShowSettings(false)}
                className="text-xs font-mono px-3 py-1.5 border border-ink/40 rounded text-ink dark:text-chalkboard-dim hover:bg-paper-200"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveKey}
                className="text-xs font-mono font-bold px-4 py-1.5 border-2 border-ink bg-highlighter text-ink rounded shadow-hard-sm hover:scale-105 active:scale-95"
              >
                Save Key
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
