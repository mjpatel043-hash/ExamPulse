"use client";

import React, { useEffect, useRef, useState } from "react";
import { playClockTick, toggleAudioMute, getAudioMuted } from "@/lib/audio";

interface HeroStopwatchProps {
  totalMinutes: number;
  onTimeUp?: () => void;
  onJumpToQuiz: () => void;
}

export const HeroStopwatch: React.FC<HeroStopwatchProps> = ({
  totalMinutes,
  onTimeUp,
  onJumpToQuiz,
}) => {
  const totalSeconds = Math.max(1, Math.round(totalMinutes * 60));
  const [secondsRemaining, setSecondsRemaining] = useState(totalSeconds);
  const [isActive, setIsActive] = useState(true);
  const [isMuted, setIsMuted] = useState(false);

  const onTimeUpRef = useRef(onTimeUp);
  const hasTriggeredTimeUpRef = useRef(false);

  useEffect(() => {
    onTimeUpRef.current = onTimeUp;
  }, [onTimeUp]);

  useEffect(() => {
    setIsMuted(getAudioMuted());
  }, []);

  // Sync if totalMinutes changes
  useEffect(() => {
    setSecondsRemaining(Math.max(1, Math.round(totalMinutes * 60)));
    setIsActive(true);
    hasTriggeredTimeUpRef.current = false;
  }, [totalMinutes]);

  // Run single stable 1-second interval while active
  useEffect(() => {
    if (!isActive) return;

    const interval = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          return 0;
        }
        playClockTick();
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isActive]);

  // Trigger onTimeUp outside state updater exactly once when countdown hits 0
  useEffect(() => {
    if (secondsRemaining === 0 && !hasTriggeredTimeUpRef.current) {
      hasTriggeredTimeUpRef.current = true;
      setIsActive(false);
      onTimeUpRef.current?.();
    }
  }, [secondsRemaining]);

  const handleToggleSound = () => {
    const next = toggleAudioMute();
    setIsMuted(next);
  };

  const minutes = Math.floor(secondsRemaining / 60);
  const seconds = secondsRemaining % 60;
  const formattedTime = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

  // Pencil progress ring math
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const progressRatio = totalSeconds > 0 ? secondsRemaining / totalSeconds : 0;
  const strokeDashoffset = circumference - progressRatio * circumference;

  const isLowTime = secondsRemaining > 0 && secondsRemaining <= 120; // Last 2 minutes

  return (
    <div className="relative border-2 border-ink dark:border-chalkboard-border bg-paper-100 dark:bg-chalkboard-surface rounded-md p-4 sm:p-5 shadow-hard flex flex-col sm:flex-row items-center justify-between gap-4 transition-colors no-print">
      {/* Stopwatch Hero Ring & Countdown */}
      <div className="flex items-center gap-4">
        <div className="relative w-28 h-28 sm:w-32 sm:h-32 flex items-center justify-center flex-shrink-0">
          {/* Pencil circle progress ring SVG */}
          <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 160 160">
            {/* Background faint track */}
            <circle
              cx="80"
              cy="80"
              r={radius}
              className="text-paper-300 dark:text-chalkboard-border stroke-current"
              strokeWidth="7"
              fill="transparent"
              strokeDasharray="4 4"
            />
            {/* Active pencil-drawn stroke */}
            <circle
              cx="80"
              cy="80"
              r={radius}
              className={`stroke-current transition-all duration-1000 ${
                isLowTime
                  ? "text-redpen animate-pulse"
                  : "text-ink dark:text-chalkboard-yellow"
              }`}
              strokeWidth="8"
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
            />
          </svg>

          {/* Central Time Display */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span
              className={`font-mono text-2xl sm:text-3xl font-black tracking-tight ${
                isLowTime
                  ? "text-redpen animate-bounce"
                  : "text-ink dark:text-chalkboard-white"
              }`}
            >
              {formattedTime}
            </span>
            <span className="text-[10px] font-mono uppercase tracking-widest text-ink-faded dark:text-chalkboard-dim">
              {isActive ? "TICKING" : "PAUSED"}
            </span>
          </div>
        </div>

        {/* Sprint Status & Info */}
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="rubber-stamp text-[10px] py-0.5 px-2 rotate-[-1deg]">
              LIVE SPRINT
            </span>
            {isLowTime && (
              <span className="font-hand text-xs font-bold text-redpen animate-pulse">
                ⚠️ Hurry! Wrapping up!
              </span>
            )}
          </div>
          <h3 className="font-serif text-lg font-bold text-ink dark:text-chalkboard-white">
            {totalMinutes}-Minute Exam Session
          </h3>
          <p className="text-xs font-sans text-ink-faded dark:text-chalkboard-dim leading-relaxed">
            Absorb the code, memory trick & reality check. Then jump straight to the quiz!
          </p>
        </div>
      </div>

      {/* Timer Controls */}
      <div className="flex sm:flex-col items-center gap-2 w-full sm:w-auto">
        <div className="flex items-center gap-2 w-full">
          <button
            type="button"
            onClick={() => setIsActive(!isActive)}
            className="flex-1 text-xs font-mono font-bold px-3 py-2 rounded border border-ink bg-paper-200 dark:bg-chalkboard-bg text-ink dark:text-chalkboard-white shadow-hard-sm hover:bg-paper-300 active:scale-95 transition-all text-center"
          >
            {isActive ? "⏸ Pause" : "▶ Resume"}
          </button>

          <button
            type="button"
            onClick={handleToggleSound}
            title={isMuted ? "Unmute ticking & sounds" : "Mute ticking sounds"}
            className="text-xs font-mono px-2.5 py-2 rounded border border-ink bg-paper-200 dark:bg-chalkboard-bg text-ink dark:text-chalkboard-white shadow-hard-sm hover:bg-paper-300"
          >
            {isMuted ? "🔇" : "🔔"}
          </button>
        </div>

        <button
          type="button"
          onClick={onJumpToQuiz}
          className="w-full text-xs font-mono font-bold px-4 py-2 rounded border-2 border-ink bg-highlighter dark:bg-chalkboard-yellow text-ink shadow-hard-sm hover:scale-105 active:scale-95 transition-all text-center"
        >
          ✍️ Start Quiz Now →
        </button>
      </div>
    </div>
  );
};
