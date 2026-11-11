"use client";

import React from "react";
import { QuizQuestion, RevisionTopic } from "@/lib/types";

interface ScorecardProps {
  questions: QuizQuestion[];
  userResponses: Record<string, number>;
  topics: RevisionTopic[];
  onStartWeakTopicLoop: (weakTopics: string[]) => void;
  onRetakeSprint: () => void;
  onNewNotes: () => void;
  isWeakReSprint?: boolean;
}

export const Scorecard: React.FC<ScorecardProps> = ({
  questions,
  userResponses,
  topics,
  onStartWeakTopicLoop,
  onRetakeSprint,
  onNewNotes,
  isWeakReSprint,
}) => {
  // Compute score
  let correctCount = 0;
  const incorrectQuestions: QuizQuestion[] = [];
  const weakTopicSet = new Set<string>();

  questions.forEach((q) => {
    const selected = userResponses[q.id];
    if (selected === q.answerIndex) {
      correctCount++;
    } else {
      incorrectQuestions.push(q);
      weakTopicSet.add(q.topic);
    }
  });

  const totalQuestions = questions.length;
  const percentage = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
  const weakTopicsList = Array.from(weakTopicSet);

  // Rubber-stamp verdict calculation
  let stampVerdict = "NEEDS REVISION";
  let stampColor = "border-redpen text-redpen dark:border-redpen dark:text-chalkboard-red";
  let teacherComment =
    "Focus on the circled weak topics below before entering the exam hall tomorrow!";

  if (percentage >= 80) {
    stampVerdict = "EXCELLENT — GTU READY!";
    stampColor = "border-ink text-ink dark:border-chalkboard-yellow dark:text-chalkboard-yellow";
    teacherComment =
      "Solid understanding of core concepts! You are well-prepared for tomorrow's paper.";
  } else if (percentage >= 50) {
    stampVerdict = "BORDERLINE PASS — POLISH WEAK AREAS";
    stampColor = "border-redpen text-redpen dark:border-redpen dark:text-chalkboard-red";
    teacherComment =
      "Good effort, but a few critical GTU 7-mark definitions slipped through. Fix them now!";
  }

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6">
      {/* Rubber Stamp Header Card */}
      <div className="relative border-2 border-ink dark:border-chalkboard-border bg-paper-50 dark:bg-chalkboard-surface rounded-md p-6 sm:p-8 shadow-hard-lg washi-tape animate-deal text-center">
        {/* Sprint Type Pill */}
        <div className="flex items-center justify-center gap-2 mb-3">
          <span className="text-xs font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded bg-paper-200 dark:bg-chalkboard-border text-ink dark:text-chalkboard-dim border border-ink/30">
            {isWeakReSprint ? "Re-Revision Loop Scorecard" : "Official Sprint Results"}
          </span>
        </div>

        {/* Large Rubber-Stamp Result */}
        <div className="my-4">
          <div className={`rubber-stamp text-2xl sm:text-4xl py-2 px-6 rotate-[-2.5deg] animate-stamp ${stampColor}`}>
            {correctCount}/{totalQuestions} — {stampVerdict}
          </div>
        </div>

        {/* Numerical Breakdown */}
        <div className="flex items-center justify-center gap-6 mt-6 pt-4 border-t border-dashed border-ink/30 dark:border-chalkboard-border">
          <div>
            <span className="block font-mono text-2xl sm:text-3xl font-black text-ink dark:text-chalkboard-white">
              {percentage}%
            </span>
            <span className="text-[11px] font-mono text-ink-faded dark:text-chalkboard-dim uppercase">
              Accuracy
            </span>
          </div>

          <div className="w-px h-8 bg-ink/20 dark:bg-chalkboard-border"></div>

          <div>
            <span className="block font-mono text-2xl sm:text-3xl font-black text-redpen dark:text-chalkboard-red">
              {weakTopicsList.length}
            </span>
            <span className="text-[11px] font-mono text-ink-faded dark:text-chalkboard-dim uppercase">
              Weak Topics
            </span>
          </div>

          <div className="w-px h-8 bg-ink/20 dark:bg-chalkboard-border"></div>

          <div>
            <span className="block font-mono text-2xl sm:text-3xl font-black text-ink dark:text-chalkboard-white">
              {correctCount}
            </span>
            <span className="text-[11px] font-mono text-ink-faded dark:text-chalkboard-dim uppercase">
              Mastered
            </span>
          </div>
        </div>

        {/* Handwritten Teacher Evaluation */}
        <div className="mt-6 p-3 rounded bg-highlighter/40 dark:bg-chalkboard-bg border border-ink/30 dark:border-chalkboard-border">
          <span className="text-xs font-mono font-bold uppercase text-ink dark:text-chalkboard-dim block mb-1">
            Teacher&apos;s Midnight Note:
          </span>
          <p className="font-hand text-lg sm:text-xl text-ink dark:text-chalkboard-white leading-relaxed">
            &ldquo;{teacherComment}&rdquo;
          </p>
        </div>
      </div>

      {/* WEAK TOPIC SECTION (RED-PEN CIRCLED LIST) */}
      {weakTopicsList.length > 0 ? (
        <div className="border-2 border-redpen/70 bg-redpen-light/30 dark:bg-chalkboard-surface rounded-md p-5 sm:p-6 shadow-hard animate-deal">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <span className="text-lg">⭕</span>
              <h3 className="font-serif text-xl font-bold text-redpen dark:text-chalkboard-red">
                Weak Topics Marked for Immediate Revision
              </h3>
            </div>
            <span className="text-xs font-mono text-redpen dark:text-chalkboard-red font-bold">
              {weakTopicsList.length} gaps detected
            </span>
          </div>

          <p className="text-xs font-sans text-ink-faded dark:text-chalkboard-dim mb-4">
            You missed questions on these specific topics. Don&apos;t panic — let the loop regenerate targeted notes and re-quiz you right now.
          </p>

          <div className="space-y-3 mb-6">
            {weakTopicsList.map((topicName, idx) => {
              const missedQ = incorrectQuestions.find((q) => q.topic === topicName);
              return (
                <div
                  key={idx}
                  className="p-3.5 rounded border border-redpen/60 bg-paper-50 dark:bg-chalkboard-bg shadow-hard-sm"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="red-circle font-mono text-xs font-bold text-redpen dark:text-chalkboard-red">
                      {topicName}
                    </span>
                    <span className="text-[10px] font-mono text-redpen dark:text-chalkboard-red font-bold">
                      Needs Review
                    </span>
                  </div>

                  {missedQ && (
                    <div className="mt-2 text-xs font-sans text-ink-faded dark:text-chalkboard-dim">
                      <span className="font-bold text-ink dark:text-chalkboard-white">
                        Missed Question:
                      </span>{" "}
                      {missedQ.question}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* THE WEAK-TOPIC LOOP CTA */}
          <div className="p-4 rounded-md border-2 border-dashed border-redpen dark:border-chalkboard-red bg-paper-50 dark:bg-chalkboard-bg text-center">
            <h4 className="font-serif text-lg font-bold text-ink dark:text-chalkboard-white mb-1">
              Ready to Close These Gaps?
            </h4>
            <p className="text-xs font-sans text-ink-faded dark:text-chalkboard-dim mb-4 max-w-md mx-auto">
              Click below to start a quick 5-minute targeted revision session containing only these {weakTopicsList.length} weak topics, followed by a re-quiz.
            </p>

            <button
              type="button"
              onClick={() => onStartWeakTopicLoop(weakTopicsList)}
              className="w-full sm:w-auto font-serif text-base sm:text-lg font-bold px-7 py-3 rounded border-2 border-ink bg-redpen text-white shadow-hard hover:bg-redpen-dark active:scale-95 transition-all"
            >
              🔄 Fix My Weak Topics (Re-Revision Loop) →
            </button>
          </div>
        </div>
      ) : (
        <div className="border-2 border-ink dark:border-chalkboard-border bg-highlighter/60 dark:bg-chalkboard-surface rounded-md p-6 text-center shadow-hard animate-deal">
          <div className="text-4xl mb-2">🎉</div>
          <h3 className="font-serif text-2xl font-bold text-ink dark:text-chalkboard-white mb-1">
            Zero Weak Topics! Clean Sweep!
          </h3>
          <p className="text-xs font-sans text-ink-faded dark:text-chalkboard-dim max-w-md mx-auto mb-4">
            You aced every single question from your notes! You are completely dialed in for this topic. Sleep well or revise your next subject.
          </p>
        </div>
      )}

      {/* Action Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={onRetakeSprint}
          className="text-xs font-mono font-bold px-4 py-2.5 rounded border border-ink/60 bg-paper-200 dark:bg-chalkboard-border text-ink dark:text-chalkboard-white shadow-hard-sm hover:bg-paper-300 transition-all"
        >
          ↺ Retake Full Sprint
        </button>

        <button
          type="button"
          onClick={onNewNotes}
          className="text-xs font-mono font-bold px-5 py-2.5 rounded border-2 border-ink bg-highlighter text-ink dark:bg-chalkboard-yellow dark:text-ink shadow-hard hover:scale-105 active:scale-95 transition-all"
        >
          📄 Revise New Material / Next Subject →
        </button>
      </div>
    </div>
  );
};
