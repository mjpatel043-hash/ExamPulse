export type SprintDuration = 15 | 30 | 60;

export interface RevisionTopic {
  id: string;
  topic: string;
  importance: 1 | 2 | 3 | 4 | 5; // 5 = high-yield 7-mark question in GTU
  gtuYieldLabel?: string; // e.g. "GTU 7-Mark Frequent", "3-Mark Definition"
  definition: string; // Comprehensive, exam-ready answer definition
  diagram?: string; // Clear ASCII / workflow / architecture diagram
  examples?: string[]; // Concrete real-world examples and practical applications
  key_points: string[]; // 3-5 punchy points
  formula_or_code: string | null; // short snippet or formula
  remember_this: string; // memory trick / real-life analogy
  reality_check?: string; // real-world engineering reality check
  exam_tip: string; // how it is asked in GTU exams
  source_quote: string; // exact sentence from student's notes
  isMastered?: boolean;
}

export interface QuizQuestion {
  id: string;
  topic: string;
  difficulty: "Easy" | "Medium" | "Hard";
  question: string;
  options: [string, string, string, string];
  answerIndex: number; // 0, 1, 2, 3
  explanation: string; // clear explanation why it's right and others wrong
  source_quote: string; // exact excerpt from notes proving answer
}

export interface SprintConfig {
  durationMinutes: SprintDuration;
  rawMaterial: string;
  syllabusOrMarks?: string;
  theme: "notebook" | "chalkboard";
}

export type StampVerdict = "ACE_IT" | "PASS_READY" | "NEEDS_REVISION";

export interface SprintSession {
  id: string;
  createdAt: number;
  config: SprintConfig;
  topics: RevisionTopic[];
  questions: QuizQuestion[];
  fullTopics?: RevisionTopic[];
  fullQuestions?: QuizQuestion[];
  quizResponses: Record<string, number>; // questionId -> selectedOptionIndex
  weakTopicNames: string[];
  isWeakReSprint: boolean;
  score?: {
    correct: number;
    total: number;
    percentage: number;
    verdict: StampVerdict;
  };
}

export interface GTUSampleNote {
  id: string;
  title: string;
  subject: string;
  code: string;
  summary: string;
  notesContent: string;
  syllabusHint: string;
}

export type UploadFileStatus = "idle" | "uploading" | "uploaded" | "failed";

export interface UploadedFileRecord {
  id: string;
  name: string;
  originalName: string;
  size: number;
  type: string; // extension e.g. "pdf", "docx", "png"
  mimeType: string;
  category: "document" | "image";
  url?: string;
  previewUrl?: string; // thumbnail / data URL for preview
  uploadedAt: number;
  status: UploadFileStatus;
  progress?: number;
  errorMessage?: string;
  extractedText?: string;
  wordCount?: number;
  storageProvider?: "vercel-blob" | "local-persistent";
}

