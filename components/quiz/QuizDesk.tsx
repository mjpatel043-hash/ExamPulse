"use client";

import React, { useState } from "react";
import { QuizQuestion } from "@/lib/types";
import { playStampThud, playCorrectChime } from "@/lib/audio";

interface QuizDeskProps {
  questions: QuizQuestion[];
  onCompleteQuiz: (responses: Record<string, number>) => void;
  onExitQuiz?: () => void;
}

export const QuizDesk: React.FC<QuizDeskProps> = ({
  questions,
  onCompleteQuiz,
  onExitQuiz,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userResponses, setUserResponses] = useState<Record<string, number>>({});
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswerRevealed, setIsAnswerRevealed] = useState(false);

  const currentQ = questions[currentIndex];

  if (!currentQ) {
    return (
      <div className="w-full max-w-3xl mx-auto border-2 border-ink dark:border-chalkboard-border bg-paper-50 dark:bg-chalkboard-surface rounded-md p-6 text-center shadow-hard">
        <h2 className="font-serif text-xl font-bold text-ink dark:text-chalkboard-white mb-2">
          No Quiz Questions Available
        </h2>
        <p className="text-xs font-sans text-ink-faded dark:text-chalkboard-dim mb-4">
          No quiz questions were generated for this session. Return to your revision cards or try generating a new sprint.
        </p>
        {onExitQuiz && (
          <button
            type="button"
            onClick={onExitQuiz}
            className="font-serif text-sm font-bold px-5 py-2.5 rounded border-2 border-ink bg-highlighter text-ink shadow-hard-sm hover:scale-105 active:scale-95 transition-all"
          >
            ← Back to Revision Cards
          </button>
        )}
      </div>
    );
  }

  const handleSelectOption = (optIndex: number) => {
    if (isAnswerRevealed) return; // Prevent changing after revealing
    setSelectedOption(optIndex);
    setIsAnswerRevealed(true);

    const isCorrect = optIndex === currentQ.answerIndex;
    playStampThud();
    if (isCorrect) {
      setTimeout(() => {
        playCorrectChime();
      }, 140);
    }

    const updated = {
      ...userResponses,
      [currentQ.id]: optIndex,
    };
    setUserResponses(updated);
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setIsAnswerRevealed(false);
    } else {
      playStampThud();
      onCompleteQuiz(userResponses);
    }
  };

  // Difficulty badge colors
  const difficultyColors = {
    Easy: "bg-pencilblue/10 text-pencilblue dark:text-blue-300 border-pencilblue/40",
    Medium: "bg-highlighter/60 text-ink dark:bg-chalkboard-surface dark:text-chalkboard-yellow border-ink/40 dark:border-chalkboard-border",
    Hard: "bg-redpen/10 text-redpen dark:text-chalkboard-red border-redpen/40",
  };

  const optionLetters = ["A", "B", "C", "D"];

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6">
      {/* Quiz Header Bar */}
      <div className="border-2 border-ink dark:border-chalkboard-border bg-paper-100 dark:bg-chalkboard-surface rounded-md p-4 shadow-hard flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="rubber-stamp text-[10px] py-0.5 px-2 rotate-[-2deg]">
              EXAM SPRINT QUIZ
            </span>
            <span className="text-xs font-mono text-ink-faded dark:text-chalkboard-dim">
              Strictly Source-Grounded
            </span>
          </div>
          <h2 className="font-serif text-lg font-bold text-ink dark:text-chalkboard-white">
            Question {currentIndex + 1} of {questions.length}
          </h2>
        </div>

        {/* Progress Bar (Pencil ruler style) */}
        <div className="w-full sm:w-48 bg-paper-300 dark:bg-chalkboard-bg h-3.5 rounded border border-ink dark:border-chalkboard-border overflow-hidden p-0.5">
          <div
            className="bg-redpen h-full rounded transition-all duration-300"
            style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
          ></div>
        </div>
      </div>

      {/* Main Question Card */}
      {currentQ && (
        <div className="relative border-2 border-ink dark:border-chalkboard-border bg-paper-50 dark:bg-chalkboard-surface rounded-md p-5 sm:p-7 shadow-hard-lg animate-deal">
          {/* Tags */}
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span className="text-xs font-mono px-2 py-0.5 rounded bg-paper-200 dark:bg-chalkboard-border text-ink dark:text-chalkboard-dim border border-ink/30">
              Topic: {currentQ.topic}
            </span>

            <span
              className={`text-xs font-mono font-bold px-2 py-0.5 rounded border ${
                difficultyColors[currentQ.difficulty] || "border-ink"
              }`}
            >
              {currentQ.difficulty}
            </span>
          </div>

          {/* Question Text */}
          <h3 className="font-serif text-xl sm:text-2xl font-bold text-ink dark:text-chalkboard-white mb-6 leading-snug">
            {currentQ.question}
          </h3>

          {/* Options Grid */}
          <div className="space-y-3">
            {currentQ.options.map((option, optIdx) => {
              const isSelected = selectedOption === optIdx;
              const isCorrectAnswer = optIdx === currentQ.answerIndex;

              let optionStyle =
                "border-ink/60 bg-paper-100 dark:bg-chalkboard-bg hover:bg-paper-200 dark:hover:bg-chalkboard-border text-ink dark:text-chalkboard-white";

              if (isAnswerRevealed) {
                if (isSelected && isCorrectAnswer) {
                  // Correct selection!
                  optionStyle = "border-redpen bg-redpen-light/40 dark:bg-redpen/20 text-ink dark:text-chalkboard-white ring-2 ring-redpen";
                } else if (isSelected && !isCorrectAnswer) {
                  // Wrong selection!
                  optionStyle = "border-redpen bg-redpen-light/60 dark:bg-redpen/30 text-redpen-dark dark:text-chalkboard-red opacity-90";
                } else if (!isSelected && isCorrectAnswer) {
                  // Revealed correct
                  optionStyle = "border-ink bg-highlighter/80 dark:bg-chalkboard-border dark:text-chalkboard-yellow text-ink ring-2 ring-ink dark:ring-chalkboard-yellow";
                } else {
                  optionStyle = "opacity-40 border-ink/30 bg-paper-200 dark:bg-chalkboard-bg text-ink dark:text-chalkboard-dim";
                }
              }

              return (
                <button
                  key={optIdx}
                  type="button"
                  onClick={() => handleSelectOption(optIdx)}
                  disabled={isAnswerRevealed}
                  className={`w-full text-left p-3.5 sm:p-4 rounded border-2 transition-all relative flex items-start gap-3 shadow-hard-sm ${optionStyle}`}
                >
                  {/* Option Letter Tag */}
                  <span className="w-6 h-6 rounded-full border border-ink/50 dark:border-chalkboard-border bg-paper-200 dark:bg-chalkboard-surface flex items-center justify-center font-mono font-bold text-xs flex-shrink-0 mt-0.5 text-ink dark:text-chalkboard-white">
                    {optionLetters[optIdx]}
                  </span>

                  {/* Option Text */}
                  <span className="font-sans text-xs sm:text-sm leading-relaxed flex-1">
                    {option}
                  </span>

                  {/* Tick / Cross Rubber Stamp on chosen option */}
                  {isAnswerRevealed && isSelected && (
                    <div className="animate-stamp flex-shrink-0">
                      {isCorrectAnswer ? (
                        <span className="rubber-stamp text-xs py-0.5 px-2 bg-paper-50 dark:bg-chalkboard-bg border-redpen text-redpen">
                          CORRECT ✓
                        </span>
                      ) : (
                        <span className="rubber-stamp text-xs py-0.5 px-2 bg-paper-50 dark:bg-chalkboard-bg border-redpen text-redpen">
                          INCORRECT ✗
                        </span>
                      )}
                    </div>
                  )}

                  {/* If user missed it, mark the right one with teacher arrow */}
                  {isAnswerRevealed && !isSelected && isCorrectAnswer && (
                    <div className="flex-shrink-0 font-hand text-xs text-redpen dark:text-chalkboard-yellow font-bold">
                      ← Correct Answer
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Instant Explanation Card (Appears after answer) */}
          {isAnswerRevealed && (
            <div className="mt-6 pt-5 border-t-2 border-dashed border-ink/30 dark:border-chalkboard-border animate-deal">
              <div className="p-4 rounded bg-paper-200/90 dark:bg-chalkboard-bg border border-ink/40 dark:border-chalkboard-border mb-4">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="text-sm">📝</span>
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-ink dark:text-chalkboard-white">
                    Teacher&apos;s Explanation:
                  </span>
                </div>
                <p className="font-sans text-xs sm:text-sm text-ink dark:text-chalkboard-white leading-relaxed mb-3">
                  {currentQ.explanation}
                </p>

                {/* Source Quote Box */}
                <div className="p-2.5 rounded bg-highlighter/50 dark:bg-chalkboard-surface border-l-3 border-ink dark:border-chalkboard-yellow">
                  <span className="text-[10px] font-mono uppercase font-bold text-ink-faded dark:text-chalkboard-dim block mb-0.5">
                    Exact Notes Quote (Source Line):
                  </span>
                  <p className="font-mono text-xs text-ink dark:text-chalkboard-white italic">
                    &ldquo;{currentQ.source_quote}&rdquo;
                  </p>
                </div>
              </div>

              {/* Next Question CTA */}
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleNext}
                  className="font-serif text-sm sm:text-base font-bold px-6 py-2.5 rounded border-2 border-ink bg-redpen text-white shadow-hard hover:bg-redpen-dark active:scale-95 transition-all"
                >
                  {currentIndex < questions.length - 1
                    ? "Next Question →"
                    : "Finish Quiz & View Scorecard 🎓"}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
