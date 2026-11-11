"use client";

import React, { useState, useEffect, useRef } from "react";
import { RevisionTopic } from "@/lib/types";
import { HeroStopwatch } from "./HeroStopwatch";
import { TopicCard } from "./TopicCard";
import { playCardSlide } from "@/lib/audio";

interface RevisionDeskProps {
  topics: RevisionTopic[];
  durationMinutes: number;
  onStartQuiz: () => void;
  onToggleMastered: (topicId: string) => void;
}

export const RevisionDesk: React.FC<RevisionDeskProps> = ({
  topics,
  durationMinutes,
  onStartQuiz,
  onToggleMastered,
}) => {
  const [activeTab, setActiveTab] = useState<"deck" | "all">("deck");
  const [currentCardIndex, setCurrentCardIndex] = useState(0);

  // Swipe handling refs
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  useEffect(() => {
    setCurrentCardIndex(0);
  }, [topics]);

  const handleNextCard = () => {
    if (currentCardIndex < topics.length - 1) {
      playCardSlide();
      setCurrentCardIndex((prev) => prev + 1);
    } else {
      onStartQuiz();
    }
  };

  const handlePrevCard = () => {
    if (currentCardIndex > 0) {
      playCardSlide();
      setCurrentCardIndex((prev) => prev - 1);
    }
  };

  // Keyboard navigation: Left Arrow (←) = Prev, Right Arrow (→) = Next (stops at last card)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (activeTab !== "deck") return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === "ArrowLeft") {
        if (currentCardIndex > 0) {
          playCardSlide();
          setCurrentCardIndex((prev) => prev - 1);
        }
      } else if (e.key === "ArrowRight") {
        if (currentCardIndex < topics.length - 1) {
          playCardSlide();
          setCurrentCardIndex((prev) => prev + 1);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentCardIndex, topics.length, activeTab]);

  // Touch Swipe handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return;
    const distance = touchStartX.current - touchEndX.current;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;

    if (isLeftSwipe) {
      handleNextCard();
    } else if (isRightSwipe) {
      handlePrevCard();
    }

    touchStartX.current = null;
    touchEndX.current = null;
  };

  const handlePrintCheatSheet = () => {
    window.print();
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      {/* Hero Stopwatch */}
      <HeroStopwatch
        totalMinutes={durationMinutes}
        onTimeUp={onStartQuiz}
        onJumpToQuiz={onStartQuiz}
      />

      {/* Desk Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-dashed border-ink/40 dark:border-chalkboard-border pb-3 no-print">
        <div className="flex items-center gap-2">
          <span className="font-serif text-lg font-bold text-ink dark:text-chalkboard-white">
            Revision Desk
          </span>
          <span className="text-xs font-mono px-2 py-0.5 rounded bg-highlighter text-ink dark:bg-chalkboard-yellow dark:text-ink border border-ink/40 font-bold">
            {topics.length} Must-Pass Topics
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Print / Download 1-Page Cheat Sheet PDF */}
          <button
            type="button"
            onClick={handlePrintCheatSheet}
            title="Print or Save as 1-Page Cheat Sheet PDF"
            className="text-xs font-mono font-bold px-3 py-1.5 rounded border border-ink/60 bg-paper-100 dark:bg-chalkboard-surface text-ink dark:text-chalkboard-yellow hover:bg-paper-200 transition-all flex items-center gap-1.5 shadow-hard-sm"
          >
            <span>🖨️</span>
            <span>Cheat Sheet PDF</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("deck")}
            className={`text-xs font-mono px-2.5 py-1.5 rounded border transition-all ${
              activeTab === "deck"
                ? "bg-ink text-white border-ink shadow-hard-sm dark:bg-chalkboard-yellow dark:text-ink dark:border-chalkboard-yellow"
                : "bg-paper-200 dark:bg-chalkboard-surface text-ink dark:text-chalkboard-dim border-ink/40"
            }`}
          >
            One-by-One Desk
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("all")}
            className={`text-xs font-mono px-2.5 py-1.5 rounded border transition-all ${
              activeTab === "all"
                ? "bg-ink text-white border-ink shadow-hard-sm dark:bg-chalkboard-yellow dark:text-ink dark:border-chalkboard-yellow"
                : "bg-paper-200 dark:bg-chalkboard-surface text-ink dark:text-chalkboard-dim border-ink/40"
            }`}
          >
            View All ({topics.length})
          </button>
        </div>
      </div>

      {/* DECK MODE (Single card with flanking switch handles and swipe) */}
      {activeTab === "deck" && (
        <div className="relative">
          {/* Card Container with Touch Swipe Detection */}
          <div
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            className="relative"
          >
            {topics[currentCardIndex] && (
              <TopicCard
                key={topics[currentCardIndex].id}
                topic={topics[currentCardIndex]}
                index={currentCardIndex}
                totalTopics={topics.length}
                onToggleMastered={onToggleMastered}
              />
            )}
          </div>

          {/* Quick Card Pips & Swipe Hint Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 mb-4 no-print">
            <span className="text-xs font-mono text-ink-faded dark:text-chalkboard-dim">
              Card {currentCardIndex + 1} of {topics.length}
            </span>

            {/* Clickable Card Number Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto py-1">
              {topics.map((t, idx) => (
                <button
                  key={t.id}
                  onClick={() => {
                    playCardSlide();
                    setCurrentCardIndex(idx);
                  }}
                  title={`Jump to Card ${idx + 1}: ${t.topic}`}
                  className={`w-8 h-8 rounded border font-mono text-xs font-bold transition-all ${
                    idx === currentCardIndex
                      ? "bg-redpen text-white border-ink scale-110 shadow-hard-sm dark:bg-chalkboard-yellow dark:text-ink dark:border-chalkboard-yellow"
                      : "bg-paper-200 text-ink dark:bg-chalkboard-surface dark:text-chalkboard-white border-ink/40 hover:bg-paper-300"
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>

            <span className="text-[11px] font-hand text-redpen dark:text-chalkboard-yellow">
              {currentCardIndex === topics.length - 1 ? "Last card! Ready for Quiz" : "Tap Next →"}
            </span>
          </div>

          {/* Flanking Bottom Navigation Controls */}
          <div className="flex items-center justify-between gap-3 pt-2 no-print">
            <button
              type="button"
              onClick={handlePrevCard}
              disabled={currentCardIndex === 0}
              className={`text-xs sm:text-sm font-mono font-bold px-5 py-3 rounded border-2 border-ink shadow-hard-sm transition-all flex items-center gap-2 ${
                currentCardIndex === 0
                  ? "opacity-40 cursor-not-allowed bg-paper-200 dark:bg-chalkboard-border dark:text-chalkboard-dim"
                  : "bg-paper-100 hover:bg-paper-200 dark:bg-chalkboard-surface dark:text-chalkboard-white active:scale-95"
              }`}
            >
              <span>←</span>
              <span>Previous Card</span>
            </button>

            <button
              type="button"
              onClick={handleNextCard}
              className="text-xs sm:text-sm font-mono font-bold px-6 py-3 rounded border-2 border-ink bg-highlighter text-ink shadow-hard hover:scale-105 active:scale-95 dark:bg-chalkboard-yellow dark:text-ink transition-all flex items-center gap-2"
            >
              <span>
                {currentCardIndex < topics.length - 1
                  ? `Next Card (${currentCardIndex + 2}/${topics.length})`
                  : "Finish Cards & Take Quiz ✍️"}
              </span>
              <span>→</span>
            </button>
          </div>
        </div>
      )}

      {/* ALL CARDS MODE (Continuous scroll / Print Friendly) */}
      {activeTab === "all" && (
        <div className="space-y-6">
          {topics.map((topic, idx) => (
            <TopicCard
              key={topic.id}
              topic={topic}
              index={idx}
              totalTopics={topics.length}
              onToggleMastered={onToggleMastered}
            />
          ))}

          <div className="text-center pt-4 no-print">
            <button
              type="button"
              onClick={onStartQuiz}
              className="font-serif text-lg font-bold px-8 py-3.5 rounded-md border-3 border-ink bg-redpen text-white shadow-hard-lg hover:bg-redpen-dark active:scale-95 transition-all"
            >
              ✍️ Done Reviewing All Cards! Launch Exam Quiz →
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
