"use client";

import React, { useState, useEffect } from "react";
import { NotebookHeader } from "@/components/ui/NotebookHeader";
import { MaterialInput } from "@/components/desk/MaterialInput";
import { SprintTicketPicker } from "@/components/desk/SprintTicketPicker";
import { RevisionDesk } from "@/components/session/RevisionDesk";
import { QuizDesk } from "@/components/quiz/QuizDesk";
import { Scorecard } from "@/components/results/Scorecard";
import {
  RevisionTopic,
  QuizQuestion,
  SprintDuration,
  SprintSession,
  GTUSampleNote,
} from "@/lib/types";
import {
  getStoredSession,
  saveStoredSession,
  clearStoredSession,
  getStoredTheme,
  setStoredTheme,
  getStoredApiKey,
} from "@/lib/storage";
import { GTU_SAMPLE_NOTES } from "@/lib/gtu-samples";

type AppStage = "input" | "revision" | "quiz" | "results";

export default function SprintNotesApp() {
  const [theme, setTheme] = useState<"notebook" | "chalkboard">("notebook");
  const [stage, setStage] = useState<AppStage>("input");
  const [rawMaterial, setRawMaterial] = useState<string>("");
  const [selectedDuration, setSelectedDuration] = useState<SprintDuration>(15);
  const [syllabusOrMarks, setSyllabusOrMarks] = useState<string>("");
  const [topics, setTopics] = useState<RevisionTopic[]>([]);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [fullTopics, setFullTopics] = useState<RevisionTopic[]>([]);
  const [fullQuestions, setFullQuestions] = useState<QuizQuestion[]>([]);
  const [quizResponses, setQuizResponses] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isWeakReSprint, setIsWeakReSprint] = useState<boolean>(false);

  // Initialize theme and restore session on mount
  useEffect(() => {
    const savedTheme = getStoredTheme();
    setTheme(savedTheme);
    if (savedTheme === "chalkboard") {
      document.documentElement.classList.add("chalkboard", "dark");
    } else {
      document.documentElement.classList.remove("chalkboard", "dark");
    }

    const savedSession = getStoredSession();
    if (savedSession && savedSession.topics?.length > 0) {
      setRawMaterial(savedSession.config.rawMaterial || "");
      setSelectedDuration(savedSession.config.durationMinutes || 15);
      setSyllabusOrMarks(savedSession.config.syllabusOrMarks || "");
      setTopics(savedSession.topics);
      setQuestions(savedSession.questions);
      setFullTopics(savedSession.fullTopics || savedSession.topics);
      setFullQuestions(savedSession.fullQuestions || savedSession.questions);
      setQuizResponses(savedSession.quizResponses || {});
      setIsWeakReSprint(savedSession.isWeakReSprint || false);
      // Always keep home page first (Tab 1) on load
      setStage("input");
    }
  }, []);

  // Theme toggle
  const handleToggleTheme = () => {
    const nextTheme = theme === "notebook" ? "chalkboard" : "notebook";
    setTheme(nextTheme);
    setStoredTheme(nextTheme);
    if (nextTheme === "chalkboard") {
      document.documentElement.classList.add("chalkboard", "dark");
    } else {
      document.documentElement.classList.remove("chalkboard", "dark");
    }
  };

  // Sample Note Selection
  const handleSelectSample = (sample: GTUSampleNote) => {
    setRawMaterial(sample.notesContent);
    setSyllabusOrMarks(sample.syllabusHint);
    setErrorMsg(null);
  };

  // Start Sprint (Invoking Server-side Gemini AI Pipeline)
  const handleStartSprint = async () => {
    if (!rawMaterial.trim() || rawMaterial.trim().length < 30) {
      setErrorMsg("Please paste some lecture notes or pick a GTU Sem 4/5 sample subject!");
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);

    try {
      const customKey = getStoredApiKey() || "";
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (customKey) {
        headers["x-gemini-key"] = customKey;
      }

      const res = await fetch("/api/sprint", {
        method: "POST",
        headers,
        body: JSON.stringify({
          rawMaterial,
          durationMinutes: selectedDuration,
          syllabusOrMarks,
        }),
      });

      const responseText = await res.text();
      let data: any = {};
      try {
        data = responseText ? JSON.parse(responseText) : {};
      } catch {
        throw new Error(`Server error (${res.status}). Failed to generate revision sprint.`);
      }

      if (!res.ok) {
        throw new Error(data.error || "Failed to generate revision sprint");
      }

      setTopics(data.topics);
      setQuestions(data.questions);
      setFullTopics(data.topics);
      setFullQuestions(data.questions);
      setQuizResponses({});
      setIsWeakReSprint(false);
      setStage("revision");

      // Save to localStorage
      const newSession: SprintSession = {
        id: `sprint-${Date.now()}`,
        createdAt: Date.now(),
        config: {
          durationMinutes: selectedDuration,
          rawMaterial,
          syllabusOrMarks,
          theme,
        },
        topics: data.topics,
        questions: data.questions,
        fullTopics: data.topics,
        fullQuestions: data.questions,
        quizResponses: {},
        weakTopicNames: [],
        isWeakReSprint: false,
      };
      saveStoredSession(newSession);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "An error occurred while generating your sprint.");
    } finally {
      setIsLoading(false);
    }
  };

  // Card Mastered Toggle
  const handleToggleMastered = (topicId: string) => {
    setTopics((prev) => {
      const updated = prev.map((t) =>
        t.id === topicId ? { ...t, isMastered: !t.isMastered } : t
      );
      const session = getStoredSession();
      if (session) {
        session.topics = updated;
        if (session.fullTopics) {
          session.fullTopics = session.fullTopics.map((t) =>
            t.id === topicId ? { ...t, isMastered: !t.isMastered } : t
          );
        }
        saveStoredSession(session);
      }
      return updated;
    });
    setFullTopics((prev) =>
      prev.map((t) => (t.id === topicId ? { ...t, isMastered: !t.isMastered } : t))
    );
  };

  // Transition from Revision to Quiz
  const handleStartQuiz = () => {
    setStage("quiz");
  };

  // Complete Quiz & Compute Results
  const handleCompleteQuiz = (responses: Record<string, number>) => {
    setQuizResponses(responses);

    // Calculate score & weak topics
    let correct = 0;
    const weakTopics: string[] = [];

    questions.forEach((q) => {
      if (responses[q.id] === q.answerIndex) {
        correct++;
      } else {
        if (!weakTopics.includes(q.topic)) {
          weakTopics.push(q.topic);
        }
      }
    });

    const total = questions.length;
    const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;

    const session = getStoredSession();
    if (session) {
      session.quizResponses = responses;
      session.weakTopicNames = weakTopics;
      session.score = {
        correct,
        total,
        percentage,
        verdict:
          percentage >= 80
            ? "ACE_IT"
            : percentage >= 50
            ? "PASS_READY"
            : "NEEDS_REVISION",
      };
      saveStoredSession(session);
    }

    setStage("results");
  };

  // Fix My Weak Topics Loop:
  // Filters to weak topics only, generates a high-intensity re-revision deck & re-quiz
  const handleStartWeakTopicLoop = (weakTopicNames: string[]) => {
    const normalizedWeak = new Set(weakTopicNames.map((n) => n.trim().toLowerCase()));
    let weakTopicsFiltered = topics.filter((t) => weakTopicNames.includes(t.topic));
    if (weakTopicsFiltered.length === 0) {
      weakTopicsFiltered = topics.filter((t) =>
        normalizedWeak.has(t.topic.trim().toLowerCase())
      );
    }

    let weakQuestionsFiltered = questions.filter((q) => weakTopicNames.includes(q.topic));
    if (weakQuestionsFiltered.length === 0) {
      weakQuestionsFiltered = questions.filter((q) =>
        normalizedWeak.has(q.topic.trim().toLowerCase())
      );
    }

    if (weakTopicsFiltered.length === 0 || weakQuestionsFiltered.length === 0) {
      setErrorMsg("Could not match missed quiz questions back to topic cards. Try retaking the full sprint.");
      return;
    }

    const baseFullTopics = fullTopics.length > 0 ? fullTopics : topics;
    const baseFullQuestions = fullQuestions.length > 0 ? fullQuestions : questions;
    if (fullTopics.length === 0) setFullTopics(baseFullTopics);
    if (fullQuestions.length === 0) setFullQuestions(baseFullQuestions);

    setTopics(weakTopicsFiltered);
    setQuestions(weakQuestionsFiltered);
    setQuizResponses({});
    setIsWeakReSprint(true);
    setStage("revision");

    // Update active session
    const session = getStoredSession();
    if (session) {
      session.fullTopics = baseFullTopics;
      session.fullQuestions = baseFullQuestions;
      session.topics = weakTopicsFiltered;
      session.questions = weakQuestionsFiltered;
      session.quizResponses = {};
      session.isWeakReSprint = true;
      delete session.score;
      saveStoredSession(session);
    }
  };

  // Retake Full Sprint
  const handleRetakeSprint = () => {
    const restoredTopics = fullTopics.length > 0 ? fullTopics : topics;
    const restoredQuestions = fullQuestions.length > 0 ? fullQuestions : questions;
    setTopics(restoredTopics);
    setQuestions(restoredQuestions);
    setQuizResponses({});
    setIsWeakReSprint(false);
    setStage("revision");

    const session = getStoredSession();
    if (session) {
      session.topics = restoredTopics;
      session.questions = restoredQuestions;
      session.quizResponses = {};
      session.isWeakReSprint = false;
      delete session.score;
      saveStoredSession(session);
    }
  };

  // Reset Desk / New Notes
  const handleResetDesk = () => {
    clearStoredSession();
    setStage("input");
    setTopics([]);
    setQuestions([]);
    setFullTopics([]);
    setFullQuestions([]);
    setQuizResponses({});
    setIsWeakReSprint(false);
    setErrorMsg(null);
  };

  return (
    <div className="min-h-screen flex flex-col font-sans transition-colors">
      {/* Notebook Header */}
      <NotebookHeader
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onResetDesk={handleResetDesk}
        onGoHome={() => setStage("input")}
        hasActiveSession={stage !== "input"}
      />

      {/* Main Study Desk Area */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6 sm:py-8">
        {/* Error Alert Banner */}
        {errorMsg && (
          <div className="mb-6 p-4 rounded-md border-2 border-redpen bg-redpen-light/80 text-ink dark:bg-chalkboard-surface dark:text-chalkboard-white flex items-start gap-3 shadow-hard-sm animate-deal">
            <span className="text-xl">⚠️</span>
            <div className="flex-1">
              <div className="font-serif font-bold text-sm text-redpen dark:text-chalkboard-red">
                Revision Notice
              </div>
              <p className="text-xs sm:text-sm font-sans mt-0.5">{errorMsg}</p>
            </div>
            <button
              onClick={() => setErrorMsg(null)}
              className="text-xs font-mono text-ink-faded hover:text-ink font-bold"
            >
              ✕
            </button>
          </div>
        )}

        {/* STAGE 1: ADD MATERIAL & SPRINT TICKETS */}
        {stage === "input" && (
          <div className="space-y-6 animate-deal">
            {/* Friendly Student Banner */}
            <div className="border-2 border-dashed border-ink/40 dark:border-chalkboard-border bg-paper-100/60 dark:bg-chalkboard-surface p-4 rounded-md">
              <div className="flex items-center gap-2 mb-1">
                <span className="rubber-stamp text-[10px] py-0.5 px-2">GTU SEM 4/5 READY</span>
                <span className="font-mono text-xs text-ink-faded dark:text-chalkboard-dim">
                  Night-before exam crunch
                </span>
              </div>
              <p className="font-serif text-base sm:text-lg font-bold text-ink dark:text-chalkboard-white leading-snug">
                Turn overwhelming lecture notes into high-yield revision cards sized to your exact time.
              </p>
              <p className="text-xs font-sans text-ink-faded dark:text-chalkboard-dim mt-1">
                Paste your notes or try one of the GTU Semester 4/5 sample notes below.
              </p>
            </div>

            {/* Active Session Notice (if user generated cards before) */}
            {topics.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-md border-2 border-ink bg-highlighter/60 dark:bg-chalkboard-surface shadow-hard-sm">
                <div className="flex items-center gap-2">
                  <span className="text-base">⚡</span>
                  <span className="text-xs font-mono font-bold text-ink dark:text-chalkboard-white">
                    You have an active revision sprint ready ({topics.length} topics • {selectedDuration}m).
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setStage("revision")}
                    className="text-xs font-mono font-bold px-3 py-1.5 rounded border border-ink bg-highlighter text-ink shadow-sm hover:scale-105 active:scale-95 transition-all"
                  >
                    View Revision Cards →
                  </button>
                  <button
                    type="button"
                    onClick={handleResetDesk}
                    className="text-xs font-mono text-redpen hover:underline px-2 py-1"
                  >
                    Reset & Start Fresh ✕
                  </button>
                </div>
              </div>
            )}

            {/* Material Ingestion Card */}
            <MaterialInput
              rawMaterial={rawMaterial}
              onChangeMaterial={setRawMaterial}
              onSelectSample={handleSelectSample}
              isLoading={isLoading}
            />

            {/* Sprint Duration Tickets */}
            <SprintTicketPicker
              selectedDuration={selectedDuration}
              onSelectDuration={setSelectedDuration}
              syllabusOrMarks={syllabusOrMarks}
              onChangeSyllabus={setSyllabusOrMarks}
              onStartSprint={handleStartSprint}
              isLoading={isLoading}
              disabled={rawMaterial.trim().length === 0}
            />
          </div>
        )}

        {/* STAGE 2: ACTIVE REVISION DESK (CARDS + HERO STOPWATCH) */}
        {stage === "revision" && (
          <RevisionDesk
            topics={topics}
            durationMinutes={isWeakReSprint ? 5 : selectedDuration}
            onStartQuiz={handleStartQuiz}
            onToggleMastered={handleToggleMastered}
          />
        )}

        {/* STAGE 3: EXAM PRESSURE QUIZ */}
        {stage === "quiz" && (
          <QuizDesk
            questions={questions}
            onCompleteQuiz={handleCompleteQuiz}
            onExitQuiz={() => setStage("revision")}
          />
        )}

        {/* STAGE 4: SCORECARD & WEAK-TOPIC LOOP */}
        {stage === "results" && (
          <Scorecard
            questions={questions}
            userResponses={quizResponses}
            topics={topics}
            onStartWeakTopicLoop={handleStartWeakTopicLoop}
            onRetakeSprint={handleRetakeSprint}
            onNewNotes={handleResetDesk}
            isWeakReSprint={isWeakReSprint}
          />
        )}
      </main>

      {/* Desk Footer */}
      <footer className="mt-auto border-t border-ink/20 dark:border-chalkboard-border py-4 text-center text-xs font-mono text-ink-faded dark:text-chalkboard-dim flex flex-wrap items-center justify-center gap-3">
        <p>EXAMPULSE • Diploma IT Exam Desk • Best of luck on tomorrow&apos;s paper!</p>
        <span className="hidden sm:inline">•</span>
        <a
          href="https://github.com/mjpatel043-hash"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded border border-ink/40 dark:border-chalkboard-border bg-paper-100 dark:bg-chalkboard-surface hover:text-ink dark:hover:text-chalkboard-white transition-colors text-[11px] font-bold"
        >
          <span>🐙</span>
          <span>github.com/mjpatel043-hash</span>
        </a>
      </footer>
    </div>
  );
}
