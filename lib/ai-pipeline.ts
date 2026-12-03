import { GoogleGenerativeAI } from "@google/generative-ai";
import { RevisionTopic, QuizQuestion, SprintDuration } from "./types";

export type GeminiErrorCode =
  | "INVALID_API_KEY"
  | "RATE_LIMIT"
  | "TIMEOUT"
  | "NETWORK"
  | "MALFORMED_RESPONSE"
  | "EMPTY_RESPONSE"
  | "UPSTREAM_ERROR";

export class GeminiPipelineError extends Error {
  code: GeminiErrorCode;
  statusCode: number;

  constructor(message: string, code: GeminiErrorCode, statusCode = 502) {
    super(message);
    this.name = "GeminiPipelineError";
    this.code = code;
    this.statusCode = statusCode;
  }
}

export interface GeminiModelLike {
  generateContent(prompt: string): Promise<{ response: { text(): string } }>;
}

export interface GenerateSprintParams {
  rawMaterial: string;
  durationMinutes: SprintDuration;
  syllabusOrMarks?: string;
  apiKey?: string;
  strictCustomKey?: boolean;
  timeoutMs?: number;
  modelFactory?: (apiKey: string, modelName: string) => GeminiModelLike;
}

export interface GenerateSprintResult {
  topics: RevisionTopic[];
  questions: QuizQuestion[];
  isFallback?: boolean;
  engine?: "gemini" | "fallback";
  modelUsed?: string;
  fallbackReason?: string;
  warnings?: string[];
}

export type SubjectDomain =
  | "blockchain"
  | "ai-ml"
  | "os"
  | "java-oop"
  | "dbms"
  | "web-security"
  | "networking"
  | "frontend-react"
  | "physics"
  | "math"
  | "general";

const CANDIDATE_GEMINI_MODELS = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-1.5-flash"] as const;
const DEFAULT_GEMINI_TIMEOUT_MS = 22000;
const MAX_GEMINI_INPUT_CHARS = 45000;

/**
 * Filter out administrative boilerplate, term dates, exam dates, circulars,
 * credit schemes, university banners, and publishing metadata.
 */
export function isBoilerplateOrMetadata(rawLine: string): boolean {
  const line = rawLine.trim().toLowerCase();
  if (!line || line.length < 3) return true;

  if (
    line.startsWith("term") ||
    line.includes("term:") ||
    line.includes("term -") ||
    line.includes("term :") ||
    line.includes("academic year") ||
    line.includes("session:") ||
    line.includes("academic session") ||
    line.includes("exam date") ||
    line.includes("date of exam") ||
    line.includes("examination date") ||
    /^(date|time|batch|center|hall ticket)\s*[:\-]/i.test(line) ||
    /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s*[-–to\/]\s*(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s*\d{2,4}/i.test(
      line
    ) ||
    /\b\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}\b/.test(line)
  ) {
    return true;
  }

  if (
    line.includes("technological university") ||
    line.includes("gujarat technological") ||
    line.includes("directorate of technical") ||
    line.includes("board of technical") ||
    line.includes("government polytechnic") ||
    line.includes("autonomous college") ||
    line.includes("department of ") ||
    line.includes("faculty of ") ||
    line.includes("affiliated to ") ||
    line.includes("approved by aicte") ||
    line.includes("accredited by")
  ) {
    return true;
  }

  if (
    line.includes("teaching and examination scheme") ||
    line.includes("teaching scheme") ||
    line.includes("examination scheme") ||
    line.includes("evaluation scheme") ||
    line.includes("scheme of examination") ||
    line.includes("specification table") ||
    line.includes("suggested specification") ||
    line.includes("total credits") ||
    line.includes("credits:") ||
    line.includes("course credits") ||
    line.includes("total marks") ||
    line.includes("passing marks") ||
    line.includes("max marks") ||
    line.includes("marks distribution") ||
    line.includes("course code") ||
    line.includes("subject code") ||
    line.includes("branch code") ||
    line.includes("curriculum structure") ||
    line.includes("diploma engineering curriculum") ||
    line.includes("course objectives") ||
    line.includes("course outcomes") ||
    line.includes("program outcomes") ||
    line.includes("program educational objectives") ||
    line.includes("prerequisites") ||
    line.includes("competency-focused") ||
    line.includes("reference books") ||
    line.includes("suggested learning resources") ||
    line.includes("text books") ||
    line.includes("list of experiments") ||
    line.includes("practical list")
  ) {
    return true;
  }

  if (
    line.includes("all rights reserved") ||
    line.includes("copyright") ||
    line.includes("isbn") ||
    line.includes("published by") ||
    line.includes("printed at") ||
    line.includes("printed by") ||
    line.includes("first edition") ||
    line.includes("second edition") ||
    line.includes("revised edition") ||
    line.includes("table of contents") ||
    line.includes("table of content") ||
    line.includes("preface") ||
    line.includes("acknowledgement") ||
    line.includes("circular no") ||
    line.includes("notification no") ||
    line.includes("office order") ||
    line.startsWith("www.") ||
    line.startsWith("http://") ||
    line.startsWith("https://") ||
    /^page\s+\d+(\s+of\s+\d+)?$/i.test(line)
  ) {
    return true;
  }

  if (
    /^(branch|semester|sem|portion|subject name|subject|code|sub code|course|year|diploma engineering)\s*[:\-]\s*[^\n]{1,65}$/i.test(
      line
    ) &&
    !line.includes("unit") &&
    !line.includes("chapter")
  ) {
    return true;
  }

  if (
    /^weightage\s*:\s*\d+%/i.test(line) ||
    /^(unit\s+topic\s+weightage|marks\s+type\s+theory|exam\s+pattern\s*\(|how\s+to\s+read\s+these\s+notes|unit\s+map\s*:|term\s+one-line\s+meaning|item\s+value$|property\s+meaning|point\s+centralized|step\s+sender|prO\s+what\s+to\s+be\s+able)/i.test(
      line
    )
  ) {
    return true;
  }

  return false;
}

function formatTitleWords(str: string): string {
  if (str !== str.toUpperCase() && str !== str.toLowerCase() && !str.includes("_")) {
    return str;
  }

  const smallWords = new Set([
    "and",
    "or",
    "vs",
    "of",
    "in",
    "to",
    "for",
    "the",
    "a",
    "an",
    "on",
    "at",
    "by",
    "with",
    "from",
  ]);
  const acronyms = new Set([
    "ai",
    "os",
    "cpu",
    "db",
    "dbms",
    "sql",
    "aws",
    "gtu",
    "it",
    "vm",
    "vms",
    "api",
    "apis",
    "iaas",
    "paas",
    "saas",
    "ram",
    "acid",
    "mvp",
    "rag",
    "llm",
    "llms",
    "ui",
    "ux",
    "cctv",
    "sdlc",
    "tcp",
    "udp",
    "ip",
    "http",
    "https",
    "json",
    "xml",
    "csv",
    "pdf",
    "lan",
    "wan",
    "vpn",
    "sjf",
    "fifo",
    "rr",
    "rsa",
    "ecc",
    "des",
    "aes",
    "sha",
    "rpc",
    "rmi",
    "dsm",
    "2pc",
    "nosql",
    "utxo",
    "evm",
    "pow",
    "pos",
    "dlt",
    "dapp",
    "dapps",
    "dao",
    "daos",
    "p2p",
    "ecdsa",
    "nft",
    "nfts",
    "defi",
    "xss",
    "csrf",
    "jsx",
    "dom",
    "1nf",
    "2nf",
    "3nf",
    "bcnf",
  ]);

  return str
    .toLowerCase()
    .split(/\s+/)
    .map((word, i) => {
      const cleanWord = word.replace(/[^a-z0-9]/g, "");
      if (acronyms.has(cleanWord)) {
        return word.toUpperCase();
      }
      if (i > 0 && smallWords.has(word)) {
        return word;
      }
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(" ");
}

function stripTitleAnnotations(raw: string): string {
  return raw
    .replace(/\[(?:MUST STUDY|IMPORTANT|GOOD TO KNOW|CO\d)\]/gi, "")
    .replace(/\(\s*\d+\s*(?:hours?|hrs?|marks?|%\s*weightage|weightage)[^)]*\)/gi, "")
    .replace(/\(\s*(?:4|3|7|\d+-\d+)\s*marks?\s*\)/gi, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Format topic titles into clean, well-capitalized concept titles.
 */
export function cleanTopicTitle(raw: string): string {
  const hadTerminalPunctuation = /[.!?]\s*$/.test(raw);
  let title = stripTitleAnnotations(raw);
  title = title.replace(/^#+\s*/, "").replace(/[:\-–—\s.]+$/, "").trim();

  // Handle "CHAPTER 5 & 6: ..." or "Unit 1 and 2: ..."
  const multiUnitMatch = title.match(
    /^(unit|chapter|module|part)s?\s*([0-9ivxlc]+\s*(?:&|and|,|\-)\s*[0-9ivxlc]+)\s*[:\-–\.]*\s*(.*)/i
  );
  if (multiUnitMatch) {
    const base = multiUnitMatch[1].charAt(0).toUpperCase() + multiUnitMatch[1].slice(1).toLowerCase();
    const prefix = base.endsWith("s") ? base : `${base}s`;
    const nums = multiUnitMatch[2].replace(/\s+/g, " ").toUpperCase();
    const rest = multiUnitMatch[3].replace(/[:\-–—\s.]+$/, "").trim();
    return rest ? `${prefix} ${nums}: ${formatTitleWords(rest)}` : `${prefix} ${nums}`;
  }

  // Handle "Unit 1: ..." or "Chapter 2: ..."
  const unitMatch = title.match(/^(unit|chapter|module|part)\s*([0-9ivxlc]+)\s*[:\-–\.]*\s*(.*)/i);
  if (unitMatch) {
    const prefix = unitMatch[1].charAt(0).toUpperCase() + unitMatch[1].slice(1).toLowerCase();
    const num = unitMatch[2].toUpperCase();
    const rest = unitMatch[3].replace(/[:\-–—\s.]+$/, "").trim();
    return rest ? `${prefix} ${num}: ${formatTitleWords(rest)}` : `${prefix} ${num}`;
  }

  // Strip Q&A prefixes like "Q1. What is ...?"
  const qaQuestionMatch = title.match(/^(?:q(?:uestion)?\s*\.?\s*\d+[\.\:\-\)]*\s*)(.+)$/i);
  if (qaQuestionMatch) {
    title = qaQuestionMatch[1].trim();
  }

  // Strip leading numbers like "1. ", "1.1 ", "1.1.1 "
  title = title.replace(/^[0-9]+(?:\.[0-9]+)*[\.\)]?\s+/, "");

  // Turn question phrasing into crisp topic title (require word boundary after articles!)
  title = title
    .replace(/^(?:what\s+(?:is|are)\s+(?:(?:a|an|the)\b\s*)?)/i, "")
    .replace(/^(?:explain|define|describe|discuss|state|list)\s+(?:(?:a|an|the)\b\s*)?/i, "")
    .replace(/^(?:write\s+(?:a\s+)?short\s+note\s+on\s+(?:the\b\s*)?)/i, "")
    .replace(/^(?:differentiate|distinguish|compare)\s+between\s+/i, "Difference Between ")
    .replace(/[?.]+$/, "")
    .trim();

  // If title has "Term: Long explanation", keep concise term as title
  const colonIdx = title.indexOf(":");
  if (colonIdx > 3 && colonIdx <= 60) {
    const before = title.slice(0, colonIdx).trim();
    const after = title.slice(colonIdx + 1).trim();
    const looksLikeSentence =
      after.length > 20 &&
      (hadTerminalPunctuation ||
        /\b(?:is|are|performs|delivers|uses|allows|stores|means|creates|enables|runs|trains|predicts)\b/i.test(
          after
        ));
    if (after.length > 55 || looksLikeSentence) {
      title = before;
    }
  }

  return formatTitleWords(title);
}

function splitSentencesSafely(text: string): string[] {
  const placeholder = "\u0000DOT\u0000";
  const masked = text
    .replace(/\b(e\.g|i\.e|etc|vs|w\.e\.f|approx|fig|Dr|Mr|Ms|No)\./gi, (_, abbr) => `${abbr}${placeholder}`)
    .replace(/(\d)\.(\d)/g, `$1${placeholder}$2`);
  return masked
    .split(/(?<=[.?!])\s+/)
    .map((s) => s.replace(new RegExp(placeholder, "g"), ".").trim())
    .filter(Boolean);
}

function endsWithContinuationMarker(text: string): boolean {
  const t = text.trim();
  if (!t) return false;
  if (/(?:e\.g\.|i\.e\.|etc\.|vs\.|approx\.|fig\.)$/i.test(t)) return true;
  const openParens = (t.match(/\(/g) || []).length;
  const closeParens = (t.match(/\)/g) || []).length;
  if (openParens > closeParens) return true;
  return !/[.!?:]$/.test(t);
}

function fitLabelWordSafe(text: string, maxLen: number): string {
  const clean = text
    .replace(/^[\s\-*•\d\.\)\(]+/, "")
    .replace(/\[(?:MUST STUDY|IMPORTANT|GOOD TO KNOW)\]/gi, "")
    .replace(/^(?:DEFINITION\s*[-:]\s*|EXAM TIP\s*:\s*|REAL-LIFE EXAMPLE\s*:\s*)/i, "")
    .replace(/\s+/g, " ")
    .trim();
  if (clean.length <= maxLen) return clean;
  const slice = clean.slice(0, maxLen - 1);
  const lastSpace = slice.lastIndexOf(" ");
  const cut = lastSpace > Math.floor(maxLen * 0.45) ? slice.slice(0, lastSpace) : slice;
  return cut.replace(/[,;:\s]+$/, "").trim();
}

function trimAtWordBoundary(text: string, maxLen: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  const slice = clean.slice(0, maxLen);
  const lastSpace = slice.lastIndexOf(" ");
  const cut = lastSpace > Math.floor(maxLen * 0.55) ? slice.slice(0, lastSpace) : slice;
  return cut.replace(/[,;:\s]+$/, "") + "...";
}

export function detectSubjectDomain(text: string): SubjectDomain {
  const lower = text.toLowerCase();
  const scores: Record<Exclude<SubjectDomain, "general">, number> = {
    blockchain: 0,
    "ai-ml": 0,
    os: 0,
    "java-oop": 0,
    dbms: 0,
    "web-security": 0,
    networking: 0,
    "frontend-react": 0,
    physics: 0,
    math: 0,
  };

  const bump = (domain: keyof typeof scores, keywords: string[]) => {
    for (const kw of keywords) {
      if (lower.includes(kw)) scores[domain] += 1;
    }
  };

  bump("blockchain", [
    "blockchain",
    "solidity",
    "ethereum",
    "bitcoin",
    "utxo",
    "smart contract",
    "hyperledger",
    "chaincode",
    "merkle",
    "nft",
    "defi",
    "dao",
    "sha-256",
    "proof of work",
    "proof of stake",
  ]);
  bump("ai-ml", [
    "generative ai",
    "llm",
    "large language model",
    "design thinking",
    "empathy map",
    "prompt",
    "token",
    "chatbot",
    "deepfake",
    "ai product",
    "explainable ai",
    "human-in-the-loop",
    "transformer",
  ]);
  bump("os", [
    "deadlock",
    "coffman",
    "banker's algorithm",
    "cpu scheduling",
    "round robin",
    "shortest job first",
    "mutual exclusion",
    "hold and wait",
    "no preemption",
    "circular wait",
    "time quantum",
    "operating system",
  ]);
  bump("java-oop", [
    "method overloading",
    "method overriding",
    "polymorphism",
    "exception handling",
    "try:",
    "finally:",
    "throws",
    "java",
    "jvm",
    "subclass",
    "superclass",
  ]);
  bump("dbms", [
    "normalization",
    "1nf",
    "2nf",
    "3nf",
    "bcnf",
    "acid",
    "atomicity",
    "durability",
    "primary key",
    "foreign key",
    "rdbms",
    "relational database",
    "dbms",
    "nosql",
  ]);
  bump("web-security", [
    "sql injection",
    "cross-site scripting",
    "xss",
    "csrf",
    "prepared statement",
    "parameterized quer",
    "zero trust",
    "firewall",
    "encryption",
  ]);
  bump("networking", ["tcp", "udp", "osi model", "ip packet", "router", "dns", "http", "sd-wan", "packet switching"]);
  bump("frontend-react", ["react", "virtual dom", "jsx", "usestate", "useeffect", "usecontext", "props", "reconciliation"]);
  bump("physics", [
    "newton",
    "inertia",
    "acceleration",
    "thermodynamics",
    "thermal equilibrium",
    "entropy",
    "kinetic",
    "momentum",
    "velocity",
    "du = dq",
  ]);
  bump("math", ["derivative", "integral", "matrix", "eigenvalue", "probability", "theorem", "calculus", "linear algebra"]);

  let best: SubjectDomain = "general";
  let maxScore = 0;
  for (const [domain, score] of Object.entries(scores) as [Exclude<SubjectDomain, "general">, number][]) {
    if (score > maxScore) {
      maxScore = score;
      best = domain;
    }
  }
  return maxScore >= 1 ? best : "general";
}

function extractFormulaFromText(lines: string[]): string | null {
  for (const raw of lines) {
    const l = raw.trim();
    if (!l || l.length > 160) continue;
    // Skip prose code or URLs
    if (/^https?:\/\//i.test(l)) continue;

    // 1. Explicit Formula / Equation label
    if (/^(?:formula|equation|pov\s*formula)\s*[:\-]/i.test(l)) {
      return `// High-Yield Exam Formula:\n${l}`;
    }

    // 2. Parenthesized math equation like "(F = m * a)" or "(dU = dQ - dW)"
    const parenEq = l.match(/\(([A-Za-z0-9_\[\]\s]{1,22}\s*(?:=|>=|<=)\s*[A-Za-z0-9_.\[\]\(\)\s+\-*/^×÷]{2,50})\)/);
    if (parenEq && /[+\-*/^×÷]|>=|<=/.test(parenEq[1])) {
      return `// High-Yield Exam Formula:\n${parenEq[1].trim()}`;
    }

    // 3. Inline formula sentence containing math equation with operators
    const eqMatch = l.match(
      /\b([A-Za-z][A-Za-z0-9_\[\],\s]{0,26}\s*(?:=|>=|<=)\s*[A-Za-z0-9_\[\]\(\)\s+\-*/^×÷.]{3,65})/
    );
    if (eqMatch) {
      const candidate = eqMatch[1].trim();
      const hasMathOp = /[+\-*/^×÷]|>=|<=|\[\s*i/.test(candidate);
      const isNotPlainGloss = !/^(?:non-fungible|gas limit|difficulty|provenance|view|pure|hash|utxo)\s*=/i.test(
        candidate
      );
      if (hasMathOp && isNotPlainGloss) {
        return `// High-Yield Exam Formula:\n${candidate}`;
      }
    }

    // 4. Unit conversion equation like "1 ETH = 10^9 Gwei = 10^18 Wei"
    if (/\b\d+\s*[A-Z]{2,5}\s*=\s*[\d,.\^]+\s*[A-Za-z]+/i.test(l)) {
      return `// Key Unit Conversion:\n${l}`;
    }
  }
  return null;
}

/**
 * Build meaningful ASCII architecture, comparison, formula, or component diagrams
 * without cutting words mid-letter or emitting meaningless placeholder rows.
 */
export function generateDynamicDiagram(
  title: string,
  keyPoints: string[],
  bodyText?: string,
  extractedDiagram?: string,
  formulaOrCode?: string | null
): string {
  if (extractedDiagram && extractedDiagram.trim().length > 20) {
    return extractedDiagram.trim();
  }

  const lower = title.toLowerCase();
  const cleanTitle = stripTitleAnnotations(title).replace(/^#+\s*/, "").trim();

  // 1. COMPARISON / DISTINCTION DIAGRAM
  if (
    lower.includes(" vs ") ||
    lower.includes("versus") ||
    lower.includes("difference") ||
    lower.includes("comparison")
  ) {
    const cleanPair = cleanTitle
      .replace(/^(?:comparison|difference between)\s*[:\-]?\s*/i, "")
      .replace(/^.*?:\s*/, "");
    const parts = cleanPair.split(/\b(?:vs\.?|versus|and)\b/i);
    const sideA = fitLabelWordSafe(parts[0] || "CONCEPT A", 26).toUpperCase();
    const sideB = fitLabelWordSafe(parts[1] || "CONCEPT B", 26).toUpperCase();

    const splitTraitsForSide = (sideName: string): string[] => {
      const stopWords = new Set(["method", "model", "system", "type", "approach", "concept", "vs", "and", "the"]);
      const tokens = sideName
        .toLowerCase()
        .split(/\s+/)
        .filter((w) => w.length >= 3 && !stopWords.has(w));
      const keyToken = tokens[tokens.length - 1] || tokens[0] || "";
      const stem = keyToken.slice(0, Math.max(4, keyToken.length - 2));

      const sourceLines = [
        ...keyPoints,
        ...(bodyText ? splitSentencesSafely(bodyText) : []),
      ];

      const traits: string[] = [];
      const seen = new Set<string>();
      for (const line of sourceLines) {
        if (!stem || !line.toLowerCase().includes(stem)) continue;
        const afterColon = line.includes(":") ? line.split(":").slice(1).join(":").trim() : line;
        const clauses = afterColon
          .split(/[.;,]|\bwhereas\b/i)
          .map((c) => fitLabelWordSafe(c, 25))
          .filter((c) => c.length >= 6 && !seen.has(c.toLowerCase()));
        for (const c of clauses) {
          seen.add(c.toLowerCase());
          traits.push(`• ${c}`);
          if (traits.length >= 3) break;
        }
        if (traits.length >= 3) break;
      }

      while (traits.length < 3) {
        const idx = traits.length;
        const fallback =
          idx === 0
            ? `• Focus: ${fitLabelWordSafe(sideName, 17)}`
            : idx === 1
            ? "• Specific rules & scope"
            : "• Distinct exam use case";
        traits.push(fallback);
      }
      return traits.slice(0, 3);
    };

    const aRows = splitTraitsForSide(sideA);
    const bRows = splitTraitsForSide(sideB);

    return [
      `┌──────────────────────────────┬──────────────────────────────┐`,
      `│ ${sideA.padEnd(28, " ")} │ ${sideB.padEnd(28, " ")} │`,
      `├──────────────────────────────┼──────────────────────────────┤`,
      `│ ${aRows[0].padEnd(28, " ")} │ ${bRows[0].padEnd(28, " ")} │`,
      `│ ${aRows[1].padEnd(28, " ")} │ ${bRows[1].padEnd(28, " ")} │`,
      `│ ${aRows[2].padEnd(28, " ")} │ ${bRows[2].padEnd(28, " ")} │`,
      `└──────────────────────────────┴──────────────────────────────┘`,
    ].join("\n");
  }

  // 2. TWO-PHASE COMMIT DIAGRAM
  if (lower.includes("commit") || lower.includes("2-phase") || lower.includes("2pc")) {
    return [
      `[ COORDINATOR ] ──(1. Prepare / Can-Commit?)──► [ PARTICIPANT NODES ]`,
      `       │                                                │`,
      `       │◄──(2. Vote: AGREE / READY or ABORT)────────────┘`,
      `       │`,
      `       ▼ (If ALL nodes vote Agree)`,
      `[ COORDINATOR ] ──(3. Global COMMIT / Rollback)──► [ PARTICIPANTS: EXECUTE ]`,
    ].join("\n");
  }

  // 3. DEADLOCK / COFFMAN CYCLE DIAGRAM
  if (lower.includes("coffman") || lower.includes("deadlock")) {
    return [
      `┌─────────────────────┐        waits for        ┌─────────────────────┐`,
      `│   PROCESS P1        │ ──────────────────────► │   RESOURCE R2       │`,
      `│   (holds R1)        │                         │   (held by P2)      │`,
      `└─────────────────────┘                         └─────────────────────┘`,
      `          ▲                                                │`,
      `          │ holds R1                            waits for  │`,
      `┌─────────────────────┐                         ┌──────────▼──────────┐`,
      `│   RESOURCE R1       │ ◄────────────────────── │   PROCESS P2        │`,
      `└─────────────────────┘        requests         └─────────────────────┘`,
    ].join("\n");
  }

  // 4. PIPELINE / LIFECYCLE / SCHEDULING FLOW
  if (
    lower.includes("pipeline") ||
    lower.includes("lifecycle") ||
    lower.includes("life cycle") ||
    lower.includes("scheduling") ||
    lower.includes("workflow")
  ) {
    const s1 = fitLabelWordSafe(keyPoints[0] || "Ready / Input Queue", 22);
    const s2 = fitLabelWordSafe(keyPoints[1] || "Execution / Logic", 22);
    const s3 = fitLabelWordSafe(keyPoints[2] || "Completion / Output", 22);
    return [
      `[ 1. INPUT / QUEUE ] ──► [ 2. PROCESS / RULES ] ──► [ 3. OUTPUT / STATE ]`,
      `         │                          │                         │`,
      `         ▼                          ▼                         ▼`,
      `  ${s1.padEnd(24, " ")} ${s2.padEnd(24, " ")} ${s3.padEnd(24, " ")}`,
    ].join("\n");
  }

  // 5. FORMULA / EQUATION FLOW DIAGRAM
  if (formulaOrCode && formulaOrCode.startsWith("// High-Yield Exam Formula:")) {
    const eqLine = fitLabelWordSafe(formulaOrCode.split("\n")[1] || cleanTitle, 50);
    const header = fitLabelWordSafe(cleanTitle, 52).toUpperCase();
    const padL = Math.max(0, Math.floor((54 - header.length) / 2));
    return [
      `┌────────────────────────────────────────────────────────┐`,
      `│ ${(" ".repeat(padL) + header).padEnd(54, " ")} │`,
      `└───────────────────────────┬────────────────────────────┘`,
      `                            │ Given Inputs / Variables`,
      `                            ▼`,
      `┌────────────────────────────────────────────────────────┐`,
      `│ FORMULA: ${eqLine.padEnd(45, " ")} │`,
      `└───────────────────────────┬────────────────────────────┘`,
      `                            │ Evaluate & Verify Units`,
      `                            ▼`,
      `┌────────────────────────────────────────────────────────┐`,
      `│ RESULT: ${fitLabelWordSafe(keyPoints[0] || "Exam Numerical / Derivation", 46).padEnd(46, " ")} │`,
      `└────────────────────────────────────────────────────────┘`,
    ].join("\n");
  }

  // 6. COMPONENT / CONCEPT MAP DIAGRAM (uses actual key points or sub-concepts)
  const items = keyPoints
    .map((kp) => {
      const colonPos = kp.indexOf(":");
      const label = colonPos > 2 && colonPos < 34 ? kp.slice(0, colonPos).trim() : kp;
      return fitLabelWordSafe(label, 44);
    })
    .filter(Boolean)
    .slice(0, 4);

  const boxHeader = fitLabelWordSafe(cleanTitle, 52).toUpperCase();
  const padLeft = Math.max(0, Math.floor((54 - boxHeader.length) / 2));
  const centeredHeader = (" ".repeat(padLeft) + boxHeader).padEnd(54, " ");

  if (items.length >= 2) {
    const lines = [
      `┌────────────────────────────────────────────────────────┐`,
      `│ ${centeredHeader} │`,
      `└───────────────────────────┬────────────────────────────┘`,
      `                            │`,
    ];
    items.forEach((item, idx) => {
      const prefix = idx < items.length - 1 ? "├─►" : "└─►";
      lines.push(`                            ${prefix} [ ${item.padEnd(44, " ")} ]`);
    });
    return lines.join("\n");
  }

  const singleSummary = fitLabelWordSafe(items[0] || bodyText || cleanTitle, 50);
  return [
    `┌────────────────────────────────────────────────────────┐`,
    `│ ${centeredHeader} │`,
    `├────────────────────────────────────────────────────────┤`,
    `│ • ${singleSummary.padEnd(52, " ")} │`,
    `└────────────────────────────────────────────────────────┘`,
  ].join("\n");
}

function getDomainExamples(domain: SubjectDomain, cleanTitle: string, content: string): string[] {
  const lower = `${cleanTitle} ${content}`.toLowerCase();

  switch (domain) {
    case "blockchain":
      if (lower.includes("nft") || lower.includes("erc-721") || lower.includes("metaverse")) {
        return [
          "University Degree & Event Tickets (ERC-721): Issuing tamper-proof, one-of-a-kind digital certificates or tickets that cannot be duplicated.",
          "Digital Art & Gaming Assets: Players owning verifiable in-game items and collectibles independently of any single game server.",
        ];
      }
      if (lower.includes("defi") || lower.includes("dao") || lower.includes("oracle")) {
        return [
          "Decentralized Price & IoT Oracles (Chainlink): Smart solar meters sign kWh production readings to mint renewable energy tokens automatically.",
          "Uniswap Liquidity Pools: Traders swap ERC-20 tokens directly against smart-contract pools governed by x * y = k without a central exchange.",
        ];
      }
      if (lower.includes("solidity") || lower.includes("ethereum") || lower.includes("smart contract") || lower.includes("re-entrancy")) {
        return [
          "Automated Escrow Smart Contract: A buyer locks ETH in a Solidity contract; funds release automatically once delivery conditions are verified.",
          "ERC-20 Token Transfers: Wallets and exchanges call standard balanceOf() and transfer() functions across any Ethereum token.",
        ];
      }
      if (lower.includes("hyperledger") || lower.includes("chaincode") || lower.includes("enterprise")) {
        return [
          "Supply Chain Provenance: Tracking pharmaceuticals or mango crates from farm to supermarket on private Hyperledger Fabric channels.",
          "Hospital Consent & Audit Trails: Storing verifiable access permissions on-chain while keeping large medical scans off-chain.",
        ];
      }
      return [
        "SHA-256 Tamper Detection: Modifying a single character in a block changes its 64-character hex hash completely, breaking the chain link.",
        "UTXO Change Output: Spending a 5 BTC UTXO to pay 2 BTC sends 2 BTC to the recipient and ~3 BTC back as a change output.",
      ];

    case "ai-ml":
      if (lower.includes("design thinking") || lower.includes("empathy") || lower.includes("persona")) {
        return [
          "Student Study App Empathy Map: Mapping what stressed exam students Say, Think, Do, and Feel to design a 15-minute sprint workflow.",
          "POV Problem Statement: '[Diploma IT Student] needs [focused 1-page cards] because [200-page PDFs cause last-minute overwhelm].'",
        ];
      }
      if (lower.includes("api") || lower.includes("token") || lower.includes("mvp") || lower.includes("monetization")) {
        return [
          "Backend API Key Proxy: Storing GEMINI_API_KEY in server .env variables and calling the LLM via a Next.js API route instead of browser JS.",
          "Token Cost Budgeting: Estimating monthly SaaS API bills from (Input Tokens × Price) + (Output Tokens × Price) per active user.",
        ];
      }
      if (lower.includes("chatbot") || lower.includes("recommendation") || lower.includes("deepfake") || lower.includes("social")) {
        return [
          "RAG Support Chatbot: Retrieving verified college syllabus PDFs before generating answers to prevent hallucinated exam dates.",
          "Recommendation Feeds: Streaming platforms combining collaborative filtering ('users like you watched') with content metadata.",
        ];
      }
      return [
        "AI Tool vs AI Product: A standalone spellchecker fixes one line (tool), while Notion AI integrates drafting, summarizing, and team workspace context (product).",
        "Human-in-the-Loop (HITL) Review: Medical or legal AI assistants flagging low-confidence predictions for mandatory human verification before action.",
      ];

    case "os":
      if (lower.includes("deadlock") || lower.includes("coffman")) {
        return [
          "Database Lock Deadlock: Transaction T1 locks Table A and waits for Table B while T2 holds Table B and waits for Table A.",
          "Device Resource Hold: Process P1 holds the Printer waiting for the Scanner while P2 holds the Scanner waiting for the Printer.",
        ];
      }
      return [
        "Banker's Safety Check: An OS delays a process's memory allocation if granting it would leave insufficient free frames for any process to finish.",
        "Round Robin Time-Sharing: Desktop schedulers give every active app a fixed 10–20 ms CPU time quantum so the UI stays responsive.",
      ];

    case "java-oop":
      if (lower.includes("overload") || lower.includes("overrid")) {
        return [
          "Method Overloading: System.out.println() accepts int, String, or double using the same method name in PrintStream.",
          "Method Overriding: A SavingsAccount subclass overrides calculateInterest() from its parent BankAccount class at runtime.",
        ];
      }
      return [
        "File I/O Cleanup: Opening a BufferedReader inside try, catching IOException in catch, and closing the stream reliably in finally.",
        "Explicit Validation: Throwing new IllegalArgumentException('Insufficient balance') when a withdrawal exceeds account funds.",
      ];

    case "dbms":
      if (lower.includes("normal") || lower.includes("1nf") || lower.includes("2nf") || lower.includes("3nf")) {
        return [
          "3NF Library Schema: Separating Student(id, dept_id) and Department(dept_id, dept_name) so updating a department name edits one row only.",
          "Eliminating Repeating Groups (1NF): Storing each student phone number as a separate atomic row rather than comma-separated values.",
        ];
      }
      return [
        "Bank Transfer (ACID Atomicity): Debiting Account A and crediting Account B either both commit together or both roll back on failure.",
        "Concurrent Seat Booking (Isolation): Two users booking the last train ticket cannot both read and claim the same seat simultaneously.",
      ];

    case "web-security":
      return [
        "Parameterized Queries vs SQLi: Using `SELECT * FROM users WHERE email = ?` treats `' OR '1'='1` as literal text instead of executable SQL.",
        "Output Escaping & CSP vs XSS: Escaping `<script>` tags in user comments prevents stolen session cookies in browsers.",
      ];

    case "frontend-react":
      return [
        "Virtual DOM Reconciliation: React diffs only the changed todo item in memory instead of re-rendering the entire HTML page.",
        "useState & useEffect: Fetching exam notes once on mount with useEffect and storing the active card index in useState.",
      ];

    case "networking":
      return [
        "TCP vs UDP Choice: File downloads and HTTPS use TCP for reliable ordered delivery, while live video calls prefer low-latency UDP.",
        "Stateful Firewall Inspection: Allowing incoming HTTP response packets only when they belong to an established outgoing TCP session.",
      ];

    case "physics":
      if (lower.includes("newton") || lower.includes("motion") || lower.includes("inertia")) {
        return [
          "Inertia & Seatbelts (First Law): When a bus brakes suddenly, passengers lurch forward because their bodies tend to stay in motion.",
          "Rocket Thrust (Third Law): Exhaust gases pushed downward exert an equal and opposite upward thrust on the rocket (and F = m * a governs acceleration).",
        ];
      }
      return [
        "Heat Engine Energy Balance (First Law): Fuel heat dQ supplied to an engine equals internal energy change dU plus mechanical work dW done.",
        "Thermometer Calibration (Zeroth Law): If thermometer B matches water A and tea C in thermal equilibrium, A and C share the same temperature.",
      ];

    case "math":
      return [
        `Step-by-Step Numerical Verification: Substitute concrete boundary values into ${cleanTitle} to verify dimensions and sign conventions.`,
        `Exam Problem Application: State the theorem/formula for ${cleanTitle} first, show intermediate substitutions, and box the final units.`,
      ];

    default:
      return [];
  }
}

/**
 * Intelligent helper to extract concrete examples from notes or synthesize domain-accurate examples.
 */
export function generateDynamicExamples(
  title: string,
  content: string,
  domainHint?: SubjectDomain
): string[] {
  const examples: string[] = [];
  const seen = new Set<string>();
  const lines = content
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);

  const pushUnique = (raw: string) => {
    const clean = raw
      .replace(/^[\s\-*•\d\.\)]+\s*/, "")
      .replace(
        /^(?:REAL-LIFE EXAMPLE|FOR EXAMPLE|EXAMPLES?|E\.G\.|SUCH AS|FAMOUS CASE|USES|APPLICATIONS?)\s*[:\-]?\s*/i,
        ""
      )
      .replace(/\s+/g, " ")
      .trim();
    if (
      clean.length < 18 ||
      clean.length > 230 ||
      /\(\d+(?:-\d+)?\s*marks\)/i.test(clean) ||
      /^explain\s+/i.test(clean) ||
      /constructor argument example/i.test(clean)
    ) {
      return;
    }
    const key = clean.toLowerCase().slice(0, 48);
    if (!seen.has(key)) {
      seen.add(key);
      examples.push(clean);
    }
  };

  for (const line of lines) {
    if (/^(?:•\s*)?(?:REAL-LIFE EXAMPLE|EXAMPLE|FAMOUS CASE|USES|APPLICATIONS?)\s*[:\-]/i.test(line)) {
      pushUnique(line);
    } else {
      const subSentences = splitSentencesSafely(line);
      for (const s of subSentences) {
        if (/\b(?:e\.g\.|for instance|for example|such as)\b/i.test(s)) {
          pushUnique(s);
        }
      }
    }
  }

  const domain = domainHint || detectSubjectDomain(`${title}\n${content}`);
  const cleanTitle = stripTitleAnnotations(title).trim();

  if (examples.length < 2) {
    const domainDefaults = getDomainExamples(domain, cleanTitle, content);
    for (const ex of domainDefaults) {
      if (examples.length >= 2) break;
      pushUnique(ex);
    }
  }

  // Last-resort neutral fallback grounded in the topic's own clauses (never fake "software workflows")
  if (examples.length === 0) {
    const sentences = splitSentencesSafely(content).filter((s) => s.length > 22);
    if (sentences.length > 0) {
      examples.push(`Applied Case (${cleanTitle}): ${trimAtWordBoundary(sentences[0], 140)}`);
    } else {
      examples.push(`Core Illustration: Write a labeled scenario or trace demonstrating ${cleanTitle} directly from your syllabus.`);
    }
  }

  return examples.slice(0, 3);
}

interface ExtractedSection {
  title: string;
  isUnitOrChapter: boolean;
  isQA?: boolean;
  parentTitle?: string;
  weightScoreHint?: number;
  body: string[];
}

function normalizeOptionForComparison(str: string): string {
  return str
    .replace(/^[\s\-*•\d\.\)\(]+/, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function pickUniqueDistractors(
  correctOption: string,
  candidates: string[],
  fallbacks: string[]
): [string, string, string] {
  const picked: string[] = [];
  const seen = new Set<string>([normalizeOptionForComparison(correctOption)]);

  for (const raw of [...candidates, ...fallbacks]) {
    const candidate = raw.replace(/^[\s\-*•]+/, "").replace(/\s+/g, " ").trim();
    if (!candidate || candidate.length < 10) continue;
    const norm = normalizeOptionForComparison(candidate);
    if (seen.has(norm)) continue;
    seen.add(norm);
    picked.push(candidate);
    if (picked.length === 3) break;
  }

  while (picked.length < 3) {
    picked.push(`All statements above contradict the definition in your notes (Choice ${picked.length + 1})`);
  }

  return [picked[0], picked[1], picked[2]];
}

function buildDomainDistractors(topic: RevisionTopic, domain: SubjectDomain): string[] {
  const cleanName = topic.topic;
  const mutators: string[] = [];

  // 1. Construct realistic conceptual inversions from the topic's own clauses
  const clauses = [
    ...topic.key_points,
    ...splitSentencesSafely(topic.definition),
  ].filter((c) => c.length > 20);

  for (const c of clauses) {
    const trimmed = trimAtWordBoundary(c, 115);
    if (/\bcompile-time\b/i.test(trimmed)) {
      mutators.push(trimmed.replace(/\bcompile-time\b/gi, "runtime"));
    } else if (/\bruntime\b/i.test(trimmed)) {
      mutators.push(trimmed.replace(/\bruntime\b/gi, "compile-time"));
    } else if (/\bsame class\b/i.test(trimmed)) {
      mutators.push(trimmed.replace(/\bsame class\b/gi, "unrelated classes with identical parameters"));
    } else if (/\ball four\b/i.test(trimmed)) {
      mutators.push(trimmed.replace(/\ball four\b/gi, "any single one of the four"));
    } else if (/\bnon-shareable\b/i.test(trimmed)) {
      mutators.push(trimmed.replace(/\bnon-shareable\b/gi, "freely shareable across concurrent processes"));
    } else if (/\bnever\b/i.test(trimmed)) {
      mutators.push(trimmed.replace(/\bnever\b/gi, "always"));
    } else if (/\balways\b/i.test(trimmed)) {
      mutators.push(trimmed.replace(/\balways\b/gi, "never"));
    } else if (/\bcannot\b/i.test(trimmed)) {
      mutators.push(trimmed.replace(/\bcannot\b/gi, "can freely"));
    } else if (/\bprevents?\b/i.test(trimmed)) {
      mutators.push(trimmed.replace(/\bprevents?\b/gi, "guarantees the occurrence of"));
    } else if (/\breduce\b/i.test(trimmed)) {
      mutators.push(trimmed.replace(/\breduce\b/gi, "intentionally maximize"));
    } else if (/\bforever\b/i.test(trimmed)) {
      mutators.push(trimmed.replace(/\bforever\b/gi, "for a single fixed millisecond before auto-terminating"));
    }
  }

  // 2. Domain-grounded plausible misconceptions (never "standalone manual workflows")
  switch (domain) {
    case "os":
      mutators.push(
        "It forces the CPU to execute only one process until system shutdown without preemption.",
        "It resolves resource conflicts automatically by duplicating non-shareable hardware devices.",
        "It assigns infinite execution time to blocked threads without checking resource allocation."
      );
      break;
    case "dbms":
      mutators.push(
        "It duplicates tables intentionally across every row to eliminate primary key constraints.",
        "It commits partial transactions to disk even when intermediate operations fail.",
        "It removes foreign keys and allows non-atomic multi-valued cells inside every column."
      );
      break;
    case "java-oop":
      mutators.push(
        "It requires identical method signatures within the same class with different return types only.",
        "It skips exception cleanup whenever an unchecked runtime exception is thrown.",
        "It prevents subclasses from redefining inherited parent behaviors."
      );
      break;
    case "blockchain":
      mutators.push(
        "It stores all ledger records on a single central corporate server with admin edit rights.",
        "It allows validators to spend the same UTXO multiple times without consensus verification.",
        "It deletes historical block hashes whenever a new transaction enters the mempool."
      );
      break;
    case "ai-ml":
      mutators.push(
        "It generates outputs using fixed hard-coded rules without any training data or feedback loop.",
        "It embeds private API keys directly inside public frontend HTML for faster responses.",
        "It replaces human-in-the-loop review and confidence cues with silent random guesses."
      );
      break;
    case "web-security":
      mutators.push(
        "It concatenates raw user input directly into SQL query strings to speed up parsing.",
        "It disables input sanitization and allows inline browser scripts to read session cookies.",
        "It trusts every authenticated browser request without verifying origin or CSRF tokens."
      );
      break;
    case "frontend-react":
      mutators.push(
        "It mutates the browser's real DOM directly on every keystroke without reconciliation.",
        "It disables component re-renders whenever state or props change.",
        "It allows hooks to be called conditionally inside nested loops without hook ordering."
      );
      break;
    case "physics":
      mutators.push(
        "It states that energy is created spontaneously from rest without any external work or heat.",
        "It assumes an object at rest accelerates continuously without any net external force.",
        "It asserts that every action force produces zero reaction force on surrounding bodies."
      );
      break;
    default:
      mutators.push(
        `${cleanName} operates without its core rules or structural constraints defined in the notes.`,
        `${cleanName} ignores the primary condition stated in the study material.`,
        `${cleanName} contradicts the mechanism described in the syllabus.`
      );
  }

  return mutators;
}

/**
 * High-accuracy MCQ Generator with varied templates, domain-grounded distractors,
 * balanced answer positions (A/B/C/D), and verbatim source citations.
 */
function generateAccurateQuestions(
  topics: RevisionTopic[],
  domain: SubjectDomain,
  targetQuestionCount?: number
): QuizQuestion[] {
  const questions: QuizQuestion[] = [];
  const letterCount = 4;

  topics.forEach((topic, idx) => {
    const otherTopics = topics.filter((_, i) => i !== idx);
    const firstParagraph = (topic.definition.split(/\n\n/)[0] || topic.definition).replace(/\s+/g, " ");
    const isSyllabusOutline = firstParagraph.includes("covers ") && firstParagraph.includes(" syllabus topics:");
    const isComparison = /\b(?:vs|versus|difference|comparison)\b/i.test(topic.topic);

    const domainFallbacks = buildDomainDistractors(topic, domain);

    // Question 1: Core Definition, Comparison, or Syllabus Topic Membership
    let q1Prompt = `Which statement accurately defines ${topic.topic}?`;
    let correct1 = trimAtWordBoundary(firstParagraph.replace(/^[\s\-*•]+/, ""), 135);

    if (isSyllabusOutline && topic.key_points.length >= 2) {
      q1Prompt = `Which syllabus topic is explicitly covered under ${topic.topic}?`;
      correct1 = trimAtWordBoundary(topic.key_points[0], 130);
    } else if (isComparison) {
      q1Prompt = `Which statement correctly describes a key distinction in ${topic.topic}?`;
    } else if (idx % 3 === 1) {
      q1Prompt = `What is the primary purpose or core concept of ${topic.topic}?`;
    } else if (idx % 3 === 2) {
      q1Prompt = `According to your study notes, how is ${topic.topic} best defined?`;
    }

    const q1Candidates = isSyllabusOutline
      ? otherTopics.flatMap((t) => (t.key_points || []).map((p) => trimAtWordBoundary(p, 120)))
      : otherTopics
          .map((t) =>
            trimAtWordBoundary(
              (t.definition.split(/\n\n/)[0] || t.definition).replace(/\s+/g, " "),
              120
            )
          )
          .concat(
            otherTopics.flatMap((t) =>
              (t.key_points || []).map((p) => trimAtWordBoundary(p.replace(/\s+/g, " "), 120))
            )
          );

    const [d1, d2, d3] = pickUniqueDistractors(correct1, q1Candidates, domainFallbacks);
    const targetIndex1 = (idx * 3 + 1) % letterCount;
    const opts1: [string, string, string, string] = ["", "", "", ""];
    const dist1 = [d1, d2, d3];
    let ptr1 = 0;
    for (let i = 0; i < 4; i++) {
      opts1[i] = i === targetIndex1 ? correct1 : dist1[ptr1++];
    }

    questions.push({
      id: `q-${idx + 1}-def`,
      topic: topic.topic,
      difficulty: idx % 2 === 0 ? "Easy" : "Medium",
      question: q1Prompt,
      options: opts1,
      answerIndex: targetIndex1,
      explanation: `From your notes: "${trimAtWordBoundary(firstParagraph, 155)}"`,
      source_quote: topic.source_quote || firstParagraph,
    });

    // Question 2: Mechanism / Key Point / Formula / Second Clause
    const points = (topic.key_points || []).filter(
      (p) => normalizeOptionForComparison(p) !== normalizeOptionForComparison(correct1)
    );
    const formulaLine = topic.formula_or_code?.startsWith("// High-Yield Exam Formula:")
      ? topic.formula_or_code.split("\n")[1]?.trim()
      : null;

    if (formulaLine && formulaLine.length > 5) {
      const targetIndexF = (idx * 3 + 2) % 4;
      const formulaDistractors = [
        formulaLine.includes("*")
          ? formulaLine.replace(/\*/g, "/")
          : formulaLine.includes("-")
          ? formulaLine.replace(/-/g, "+")
          : formulaLine.replace(/\+/g, "-"),
        ...otherTopics.flatMap((t) => (t.key_points || []).map((p) => trimAtWordBoundary(p, 115))),
        ...domainFallbacks,
      ];
      const [fd1, fd2, fd3] = pickUniqueDistractors(formulaLine, formulaDistractors, domainFallbacks);
      const optsF: [string, string, string, string] = ["", "", "", ""];
      const fDist = [fd1, fd2, fd3];
      let ptrF = 0;
      for (let i = 0; i < 4; i++) {
        optsF[i] = i === targetIndexF ? formulaLine : fDist[ptrF++];
      }

      questions.push({
        id: `q-${idx + 1}-formula`,
        topic: topic.topic,
        difficulty: "Medium",
        question: `Which formula or mathematical relationship applies to ${topic.topic}?`,
        options: optsF,
        answerIndex: targetIndexF,
        explanation: `Directly from your notes: "${formulaLine}"`,
        source_quote: formulaLine,
      });
    } else if (points.length >= 1) {
      const rawPoint = points[idx % points.length];
      const targetPoint = trimAtWordBoundary(rawPoint, 130);
      const otherTopicPoints = otherTopics
        .flatMap((t) => t.key_points || [])
        .map((p) => trimAtWordBoundary(p, 120));

      const [dp1, dp2, dp3] = pickUniqueDistractors(targetPoint, otherTopicPoints, domainFallbacks);
      const targetIndex2 = (idx * 3 + 2) % 4;
      const opts2: [string, string, string, string] = ["", "", "", ""];
      const dist2 = [dp1, dp2, dp3];
      let ptr2 = 0;
      for (let i = 0; i < 4; i++) {
        opts2[i] = i === targetIndex2 ? targetPoint : dist2[ptr2++];
      }

      const q2Prompt = isSyllabusOutline
        ? `Which additional subtopic belongs to ${topic.topic}?`
        : idx % 2 === 0
        ? `Which key rule or property is true regarding ${topic.topic}?`
        : `Which detail should be included in a full-marks answer on ${topic.topic}?`;

      questions.push({
        id: `q-${idx + 1}-mech`,
        topic: topic.topic,
        difficulty: "Hard",
        question: q2Prompt,
        options: opts2,
        answerIndex: targetIndex2,
        explanation: `Grounded in your notes: "${rawPoint}"`,
        source_quote: rawPoint,
      });
    }
  });

  if (targetQuestionCount && questions.length > targetQuestionCount) {
    return questions.slice(0, targetQuestionCount);
  }
  return questions;
}

function deriveShortTopicTitle(sentence: string, fallbackIndex: number): string {
  const clean = stripTitleAnnotations(sentence).replace(/^[\s\-*•\d\.\)]+/, "").trim();
  const colonIdx = clean.indexOf(":");
  if (colonIdx > 2 && colonIdx <= 48) {
    return cleanTopicTitle(clean.slice(0, colonIdx));
  }
  const verbMatch = clean.match(
    /^([A-Za-z0-9\s\(\)\/\-]{3,42}?)\s+(?:is a|is an|are|refers to|means|allows|tricks|prevents|enables|checks|uses)\b/i
  );
  if (verbMatch) {
    return cleanTopicTitle(verbMatch[1]);
  }
  const words = clean.split(/\s+/).slice(0, 5).join(" ").replace(/[,.;:!?]+$/, "");
  return words.length >= 4 ? cleanTopicTitle(words) : `Concept ${fallbackIndex}`;
}

function isSyllabusOutlineBody(lines: string[]): boolean {
  const nonEmpty = lines.map((l) => l.trim()).filter((l) => l && !isBoilerplateOrMetadata(l));
  if (nonEmpty.length < 2) return false;
  const headingLikeCount = nonEmpty.filter((l) => {
    const clean = stripTitleAnnotations(l);
    return (
      /^(?:\d+(?:\.\d+)*[\.\)]?\s+|•\s*|\-\s*)/.test(clean) &&
      clean.length <= 90 &&
      !/[.!?]$/.test(clean) &&
      !/\b(?:is a|is an|are|refers to|means|encloses|executes)\b/i.test(clean)
    );
  }).length;
  return headingLikeCount / nonEmpty.length >= 0.65;
}

function partitionDocumentSections(material: string): ExtractedSection[] {
  const rawLines = material
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  // 1. Detect Q&A format ("Q1. What is ...? Ans: ...")
  const qaIndices: { index: number; rawQuestion: string; inlineAnswer?: string }[] = [];
  rawLines.forEach((l, idx) => {
    if (isBoilerplateOrMetadata(l)) return;
    const inlineMatch = l.match(
      /^(?:Q(?:uestion)?\s*\.?\s*\d+[\.\:\-\)]*\s*)(.+?\?)\s+(?:Ans(?:wer)?|Sol(?:ution)?)\s*[:\-]\s*(.+)$/i
    );
    if (inlineMatch) {
      qaIndices.push({ index: idx, rawQuestion: inlineMatch[1], inlineAnswer: inlineMatch[2] });
      return;
    }
    const qMatch = l.match(/^(?:Q(?:uestion)?\s*\.?\s*\d+[\.\:\-\)]*\s*)(.+)$/i);
    if (qMatch && (qMatch[1].includes("?") || idx + 1 < rawLines.length)) {
      qaIndices.push({ index: idx, rawQuestion: qMatch[1] });
    }
  });

  if (qaIndices.length >= 2 || (qaIndices.length === 1 && /\bAns(?:wer)?\s*[:\-]/i.test(material))) {
    const qaSections: ExtractedSection[] = [];
    for (let i = 0; i < qaIndices.length; i++) {
      const start = qaIndices[i].index;
      const end = i + 1 < qaIndices.length ? qaIndices[i + 1].index : rawLines.length;
      const body: string[] = [];
      if (qaIndices[i].inlineAnswer) {
        body.push(`DEFINITION - ${qaIndices[i].inlineAnswer}`);
      }
      for (let j = start + 1; j < end; j++) {
        let line = rawLines[j];
        if (isBoilerplateOrMetadata(line)) continue;
        if (/^(?:Ans(?:wer)?|Sol(?:ution)?)\s*[:\-]\s*/i.test(line)) {
          line = line.replace(/^(?:Ans(?:wer)?|Sol(?:ution)?)\s*[:\-]\s*/i, "DEFINITION - ");
        }
        body.push(line);
      }
      if (body.length > 0) {
        qaSections.push({
          title: cleanTopicTitle(qaIndices[i].rawQuestion),
          isUnitOrChapter: false,
          isQA: true,
          body,
        });
      }
    }
    if (qaSections.length > 0) return qaSections;
  }

  // 2. Detect explicit Unit / Chapter headers
  const unitChapterIndices: { index: number; title: string; weightHint: number }[] = [];
  rawLines.forEach((l, idx) => {
    if (
      !isBoilerplateOrMetadata(l) &&
      (/^(?:unit|chapter|module|part)s?\s*([0-9ivxlc]+(?:\s*(?:&|and|,|\-)\s*[0-9ivxlc]+)?)[\s:\-\.]/i.test(l) ||
        /^(?:unit|chapter|module|part)\s*([0-9ivxlc]+)$/i.test(l))
    ) {
      const weightMatch = l.match(/(\d+)\s*(?:%|marks?|hours?|hrs?)/i);
      unitChapterIndices.push({
        index: idx,
        title: cleanTopicTitle(l),
        weightHint: weightMatch ? Number(weightMatch[1]) || 0 : 0,
      });
    }
  });

  const sections: ExtractedSection[] = [];

  if (unitChapterIndices.length >= 2) {
    for (let i = 0; i < unitChapterIndices.length; i++) {
      const startIdx = unitChapterIndices[i].index;
      const endIdx = i + 1 < unitChapterIndices.length ? unitChapterIndices[i + 1].index : rawLines.length;
      const bodyLines: string[] = [];
      for (let j = startIdx + 1; j < endIdx; j++) {
        const line = rawLines[j];
        if (!isBoilerplateOrMetadata(line)) {
          bodyLines.push(line);
        }
      }
      // Drop stub chapters with zero body lines (e.g. "CHAPTER 5 & 6: ..." at end of file) unless nothing else exists
      if (bodyLines.length > 0 || unitChapterIndices.length <= 2) {
        sections.push({
          title: unitChapterIndices[i].title,
          isUnitOrChapter: true,
          weightScoreHint: unitChapterIndices[i].weightHint,
          body: bodyLines.length > 0 ? bodyLines : [unitChapterIndices[i].title],
        });
      }
    }
    if (sections.length >= 2) return sections;
  }

  // 3. Single-chapter / numbered / markdown / conceptual headings
  let currentSection: ExtractedSection | null = null;
  for (const line of rawLines) {
    if (isBoilerplateOrMetadata(line)) continue;

    const isUnitOrChapter =
      /^(?:unit|chapter|module|part)s?\s*([0-9ivxlc]+)[\s:\-\.]/i.test(line) ||
      /^(?:unit|chapter|module)\s*([0-9ivxlc]+)$/i.test(line);

    const isNumberedHeading =
      (/^([0-9]+)\.([0-9]+(?:\.[0-9]+)?)\s+([A-Za-z].+)/.test(line) && line.length <= 85) ||
      (/^([0-9]+)[\.\)]\s+([A-Za-z].+)/.test(line) &&
        line.length <= 85 &&
        (!line.includes(":") || line.split(":")[1].trim().length < 45));

    const isMarkdownHeading = /^#{1,4}\s+(.+)/.test(line);

    const isConceptualHeading =
      !line.endsWith(".") &&
      !line.endsWith(",") &&
      line.length >= 6 &&
      line.length <= 65 &&
      (line.endsWith(":") ||
        (line.toUpperCase() === line && !line.includes(";") && line.split(" ").length <= 8));

    if (isUnitOrChapter || isNumberedHeading || isMarkdownHeading || isConceptualHeading) {
      if (currentSection && currentSection.body.length > 0) {
        sections.push(currentSection);
      }
      currentSection = {
        title: cleanTopicTitle(line),
        isUnitOrChapter,
        body: [],
      };
    } else {
      if (!currentSection) {
        currentSection = {
          title: "Core Fundamentals",
          isUnitOrChapter: false,
          body: [],
        };
      }
      currentSection.body.push(line);
    }
  }
  if (currentSection && (currentSection.body.length > 0 || sections.length === 0)) {
    sections.push(currentSection);
  }

  if (sections.length >= 2) return sections;

  // 4. Short-note / unformatted paragraph splitting
  const paragraphs = material
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter((p) => p.length > 20 && !isBoilerplateOrMetadata(p));

  if (paragraphs.length >= 2) {
    return paragraphs.slice(0, 6).map((para, i) => ({
      title: deriveShortTopicTitle(para, i + 1),
      isUnitOrChapter: false,
      body: para.split("\n").map((l) => l.trim()).filter(Boolean),
    }));
  }

  // Split single dense paragraph or bullet list into concept cards
  const cleanLines = rawLines.filter((l) => !isBoilerplateOrMetadata(l));
  const bulletLines = cleanLines.filter((l) => /^[\-*•]\s+|^\d+[\.\)]\s+/.test(l) && l.length > 22);
  if (bulletLines.length >= 2) {
    return bulletLines.slice(0, 6).map((b, i) => ({
      title: deriveShortTopicTitle(b, i + 1),
      isUnitOrChapter: false,
      body: [b],
    }));
  }

  const allSentences = splitSentencesSafely(cleanLines.join(" ")).filter((s) => s.length > 22);
  if (allSentences.length >= 3) {
    // Pair or split distinct concept sentences cleanly
    const distinctSentences = allSentences.filter((s, idx) => {
      if (idx === 0) return true;
      return /^[A-Z][A-Za-z0-9\s\(\)\-]{2,40}\s+(?:is a|is an|are|allows|tricks|prevents|uses|enables|means)\b/i.test(
        s
      );
    });
    if (distinctSentences.length >= 2) {
      const grouped: ExtractedSection[] = [];
      let curr: ExtractedSection | null = null;
      for (const s of allSentences) {
        const startsNewConcept = distinctSentences.includes(s);
        if (startsNewConcept || !curr) {
          if (curr) grouped.push(curr);
          curr = {
            title: deriveShortTopicTitle(s, grouped.length + 1),
            isUnitOrChapter: false,
            body: [s],
          };
        } else {
          curr.body.push(s);
        }
      }
      if (curr) grouped.push(curr);
      if (grouped.length >= 2) return grouped.slice(0, 6);
    }
  }

  // Single-concept short cram note: derive meaningful title instead of "Unit 1: Essential Exam Fundamentals"
  const fallbackBody = cleanLines.slice(0, 10);
  const derivedTitle =
    sections[0]?.title && sections[0].title !== "Core Fundamentals"
      ? sections[0].title
      : deriveShortTopicTitle(allSentences[0] || fallbackBody[0] || "Key Exam Concept", 1);

  return [
    {
      title: derivedTitle,
      isUnitOrChapter: false,
      body: fallbackBody,
    },
  ];
}

function expandSectionsForDuration(
  primarySections: ExtractedSection[],
  targetCount: number
): ExtractedSection[] {
  const hasUnitSections = primarySections.some((s) => s.isUnitOrChapter);
  if (primarySections.length >= targetCount || !hasUnitSections) {
    return primarySections;
  }

  const expanded: ExtractedSection[] = [];
  for (const sec of primarySections) {
    // Keep syllabus-only units intact unless there are very few units and plenty of subtopics
    if (isSyllabusOutlineBody(sec.body)) {
      expanded.push(sec);
      continue;
    }

    let currentSub: ExtractedSection | null = null;
    const subSections: ExtractedSection[] = [];
    const orphanTips: string[] = [];

    for (const line of sec.body) {
      const subMatch = line.match(/^([0-9]+)\.([0-9]+(?:\.[0-9]+)?)\s+([A-Za-z].+)/);
      if (subMatch) {
        if (currentSub) {
          const hasProse = currentSub.body.some(
            (b) => !/^(?:•\s*)?EXAM TIP\s*:/i.test(b) && !isBoilerplateOrMetadata(b)
          );
          if (hasProse) {
            subSections.push(currentSub);
          } else {
            orphanTips.push(...currentSub.body.filter((b) => /EXAM TIP/i.test(b)));
          }
        }

        const rawRest = stripTitleAnnotations(subMatch[3]).trim();
        const colonIdx = rawRest.indexOf(":");
        if (colonIdx > 2 && colonIdx <= 60) {
          const headTitle = rawRest.slice(0, colonIdx).trim();
          const inlineBody = rawRest.slice(colonIdx + 1).trim();
          currentSub = {
            title: cleanTopicTitle(headTitle),
            isUnitOrChapter: false,
            parentTitle: sec.title,
            weightScoreHint: sec.weightScoreHint,
            body: inlineBody ? [`${headTitle}: ${inlineBody}`] : [],
          };
        } else {
          currentSub = {
            title: cleanTopicTitle(rawRest),
            isUnitOrChapter: false,
            parentTitle: sec.title,
            weightScoreHint: sec.weightScoreHint,
            body: [],
          };
        }
      } else {
        if (!currentSub) {
          currentSub = {
            title: sec.title,
            isUnitOrChapter: true,
            parentTitle: sec.title,
            weightScoreHint: sec.weightScoreHint,
            body: [],
          };
        }
        currentSub.body.push(line);
      }
    }

    if (currentSub) {
      const hasProse = currentSub.body.some(
        (b) => !/^(?:•\s*)?EXAM TIP\s*:/i.test(b) && !isBoilerplateOrMetadata(b)
      );
      if (hasProse) {
        subSections.push(currentSub);
      }
    }

    const nonEmptySubs = subSections.filter((s) => s.body.length > 0);
    if (orphanTips.length > 0 && nonEmptySubs.length > 0) {
      nonEmptySubs[0].body.unshift(...orphanTips);
    }

    if (nonEmptySubs.length >= 2) {
      expanded.push(...nonEmptySubs);
    } else {
      expanded.push(sec);
    }
  }

  return expanded.length > primarySections.length ? expanded : primarySections;
}

function prioritizeSectionsBySyllabus(
  sections: ExtractedSection[],
  syllabusHint?: string
): ExtractedSection[] {
  if (!syllabusHint || !syllabusHint.trim()) return sections;

  const hintTerms = syllabusHint
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(
      (w) =>
        w.length >= 3 &&
        !["unit", "chapter", "module", "marks", "guaranteed", "question", "numerical", "portion"].includes(w)
    );

  const unitWeightMatches = Array.from(
    syllabusHint.matchAll(/(?:unit|chapter|module)\s*(\d+)[^.\n]*?(\d+)\s*(?:marks|%)/gi)
  );
  const unitWeights = new Map<string, number>();
  for (const m of unitWeightMatches) {
    unitWeights.set(m[1], Number(m[2]) || 1);
  }

  const scored = sections.map((sec, idx) => {
    const unitSource = sec.parentTitle || sec.title;
    const hay = `${unitSource} ${sec.title} ${sec.body.slice(0, 6).join(" ")}`.toLowerCase();
    let score = sec.weightScoreHint ? Math.round(sec.weightScoreHint / 5) : 0;
    const unitNumMatch = unitSource.match(/(?:unit|chapter|module)\s*(\d+)/i);
    if (unitNumMatch && unitWeights.has(unitNumMatch[1])) {
      score += (unitWeights.get(unitNumMatch[1]) || 0) * 5;
    }
    for (const term of hintTerms) {
      if (sec.title.toLowerCase().includes(term)) score += 6;
      else if (hay.includes(term)) score += 2;
    }
    return { sec, idx, score };
  });

  if (scored.some((s) => s.score > 0)) {
    scored.sort((a, b) => (b.score !== a.score ? b.score - a.score : a.idx - b.idx));
    return scored.map((s) => s.sec);
  }
  return sections;
}

function generateMemoryTrick(
  cleanTitle: string,
  keyPoints: string[],
  formulaOrCode: string | null,
  isComparison: boolean,
  answerParagraphs: string[]
): string {
  const cleanTopicShort = cleanTitle.replace(/^(?:units?|chapters?|modules?)\s*[\d&\s]+[:\s]*/i, "").trim();
  const lower = cleanTitle.toLowerCase();

  if (lower.includes("coffman")) {
    return "MHNC — Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait (all 4 must hold simultaneously for deadlock).";
  }
  if (lower.includes("overload") && lower.includes("overrid")) {
    return "OverLOAD = same class, different parameter list (Compile-time). OverRIDE = child class, exact same signature (Runtime).";
  }
  if (lower.includes("design thinking")) {
    return "E-D-I-P-T: Empathize → Define → Ideate → Prototype → Test (and Say-Think-Do-Feel for Empathy Mapping).";
  }
  if (lower.includes("acid")) {
    return "A-C-I-D: Atomicity (all/nothing), Consistency (valid state), Isolation (no interference), Durability (survives crash).";
  }
  if (lower.includes("normalization")) {
    return "1NF = Atomic values • 2NF = No Partial Dependency • 3NF = No Transitive Dependency ('The key, the whole key, and nothing but the key').";
  }

  // Auto-generate acronym from colon-labeled key points (e.g., Data, Model, Interface, Feedback -> D-M-I-F)
  const labeledTerms = keyPoints
    .map((kp) => {
      const m = kp.match(/^([A-Za-z0-9\-\s]{2,26}):\s+/);
      return m ? m[1].trim() : null;
    })
    .filter((t): t is string => Boolean(t));

  if (labeledTerms.length >= 3) {
    const letters = labeledTerms.map((t) => t.charAt(0).toUpperCase()).join("-");
    return `${letters}: ${labeledTerms.slice(0, 4).join(" • ")}.`;
  }

  if (formulaOrCode && formulaOrCode.startsWith("// High-Yield Exam Formula:")) {
    const f = formulaOrCode.split("\n")[1]?.trim() || "";
    if (f.length > 0 && f.length <= 95) {
      return `Lock in the exact formula first: ${f}`;
    }
  }

  if (isComparison && answerParagraphs.length >= 2) {
    return `${trimAtWordBoundary(answerParagraphs[0], 68)} | Contrast: ${trimAtWordBoundary(answerParagraphs[1], 68)}`;
  }

  if (keyPoints.length >= 2) {
    const k1 = trimAtWordBoundary(keyPoints[0], 56);
    const k2 = trimAtWordBoundary(keyPoints[1], 56);
    return `Anchor "${cleanTopicShort}" on 2 pillars: (1) ${k1} (2) ${k2}`;
  }

  return `Key takeaway for "${cleanTopicShort}": ${trimAtWordBoundary(answerParagraphs[0] || keyPoints[0] || cleanTopicShort, 115)}`;
}

function generateRealityCheck(
  cleanTitle: string,
  domain: SubjectDomain,
  mechanismSentences: string[]
): string {
  const cleanTopicShort = cleanTitle.replace(/^(?:units?|chapters?|modules?)\s*[\d&\s]+[:\s]*/i, "").trim();
  const lowerTitle = cleanTitle.toLowerCase();

  switch (domain) {
    case "blockchain":
      if (lowerTitle.includes("utxo") || lowerTitle.includes("bitcoin") || lowerTitle.includes("hash") || lowerTitle.includes("decentralization")) {
        return "Cryptographic hashes and signed transactions run behind every TLS handshake, Git commit, and blockchain explorer in real-world engineering.";
      }
      if (lowerTitle.includes("enterprise") || lowerTitle.includes("hyperledger") || lowerTitle.includes("chaincode")) {
        return "Enterprise blockchains like Hyperledger Fabric focus on private channels, MSP identities, and audit trails rather than public cryptocurrencies.";
      }
      return "Smart contracts are immutable once deployed on Ethereum — missing Checks-Effects-Interactions or ReentrancyGuard has caused multi-million-dollar exploits.";
    case "os":
      return "Modern databases (PostgreSQL, MySQL) use lock-timeout and wait-for-graph deadlock detection because Banker's algorithm requires knowing max future resource needs upfront.";
    case "java-oop":
      return "In production Java backends (Spring Boot), clean exception handling with try-with-resources and custom exceptions prevents silent failures and resource leaks.";
    case "ai-ml":
      return "Production AI products spend ~80% of engineering effort on data pipelines, guardrails, UX error handling, and token cost control — not just the model.";
    case "dbms":
      return "Real databases balance normalization (3NF for clean writes) with selective denormalization and indexing for high-speed analytical reads.";
    case "web-security":
      return "Parameterized queries, output encoding, and CSRF tokens are non-negotiable security defaults in modern web frameworks to block automated exploits.";
    case "frontend-react":
      return "React's reconciliation avoids costly DOM repaints, while keeping state minimal and hooks top-level prevents stale closures and infinite effect loops.";
    case "physics":
      return (
        mechanismSentences[0] ||
        `Engineering designs in engines, vehicles, and structures rely directly on ${cleanTopicShort} to predict forces, energy transfer, and safety limits.`
      );
    case "math":
      return (
        mechanismSentences[0] ||
        `Always verify boundary cases and units when applying ${cleanTopicShort} to engineering or computer science calculations.`
      );
    default:
      return (
        mechanismSentences[0] ||
        `Master the core definition, boundary conditions, and one concrete real-life case of ${cleanTopicShort} for full exam credit.`
      );
  }
}

/**
 * Native, deterministic textbook, Q&A, cram-note, and syllabus parser.
 */
export function extractBookOrSyllabusTopics(
  material: string,
  durationMinutes: SprintDuration,
  syllabusHint?: string,
  metadata?: Pick<GenerateSprintResult, "fallbackReason" | "warnings">
): GenerateSprintResult {
  const domain = detectSubjectDomain(material);
  let targetCount = 4;
  if (durationMinutes === 30) targetCount = 6;
  if (durationMinutes === 60) targetCount = 9;

  let sections = partitionDocumentSections(material);
  sections = expandSectionsForDuration(sections, targetCount);
  sections = prioritizeSectionsBySyllabus(sections, syllabusHint);

  const selectedSections = sections.slice(0, targetCount);

  const isCodeStartLine = (line: string): boolean => {
    const t = line.trim();
    return (
      /^(?:import\s+[a-zA-Z0-9_{"']|from\s+[a-zA-Z0-9_.]+\s+import|def\s+\w+\s*\(|class\s+[A-Z]\w*\s*[:(\{]|pragma\s+solidity|contract\s+[A-Z]\w*\s*(?:\{|is\b)|'use strict';|const\s*\{|module\.exports|\/\/\s*(?:SPDX|VULNERABLE|ATTACKER))/.test(
        t
      ) ||
      /^[a-z_][a-z0-9_]*\s*=\s*(?:hashlib|mnemo|SigningKey|sha256|mine|Block|Blockchain)/i.test(t)
    );
  };

  const isCodeContinuationLine = (line: string): boolean => {
    const t = line.trim();
    return (
      isCodeStartLine(t) ||
      /^(?:function\s+\w+\s*\(|mapping\s*\(|event\s+[A-Z]\w*\s*\(|modifier\s+\w+\s*\(|constructor\s*\(|require\s*\(|emit\s+[A-Z]|return\b|print\(|async\s+\w+|uint\d*\s+|int\d*\s+|bool\s+|string\s+|address\s+|try:|except\b|while\s+True:|for\s+\w+\s+in\s+|if\s*\(|if\s+not\b|receive\(\)|\}\)?;?$)/.test(
        t
      ) ||
      /^[a-z_][a-zA-Z0-9_\.\[\]]*\s*(?:\+=|-=|=)\s*/.test(t) ||
      /^\(bool\s+\w+/.test(t)
    );
  };

  const isDiagramLine = (line: string): boolean => {
    const t = line.trim();
    return (
      /[┌┐└┘├┤│─►▼]/.test(t) ||
      /^[\+\-\|]+$/.test(t) ||
      /-->|──>|<--|\/\\|\\\//.test(t) ||
      (/^\|.*\|$/.test(t) && t.includes(":"))
    );
  };

  const isTableHeaderLine = (line: string): boolean => {
    const t = line.trim();
    return /^(?:Point\s+[A-Z]|Feature\s+[A-Z]|Property\s+Meaning|Component\s+Role|Type\s+What happens|Concept\s+Details|Step\s+Sender|ERC-20 function|Line\s+Meaning|Item\s+Value$|Term\s+One-line)/i.test(
      t
    );
  };

  const cleanProseFormatting = (text: string): string => {
    return text
      .replace(/\[(?:MUST STUDY|IMPORTANT|GOOD TO KNOW)\]/gi, "")
      .replace(/^[\s\-*•]+\s*/, "")
      .replace(/^\d+(?:\.\d+)*[\.\)]?\s+(?=[A-Z])/, "")
      .replace(/^DEFINITION\s*[-–:]\s*/i, "")
      .replace(/\s+/g, " ")
      .trim();
  };

  const isBareHeadingLine = (line: string): boolean => {
    const clean = stripTitleAnnotations(line);
    if (/^(?:\d+\.\d+(?:\.\d+)?)\s+[^.!?\n]+:?$/.test(clean) && clean.length < 95) return true;
    if (!clean.includes(":") && !/[.!?]$/.test(clean) && clean.split(/\s+/).length <= 7 && clean.length < 55) {
      return true;
    }
    if (clean.endsWith(":") && clean.split(/\s+/).length <= 10) return true;
    return false;
  };

  const stripBalancedInlineIntro = (s: string): string => {
    const m = s.match(/^(Introduction\s+to\s+[^:()]{3,42}):\s+(.{25,})$/i);
    if (!m) return s;
    return m[2].trim();
  };

  const reconstructSection = (rawBody: string[]) => {
    const proseLines: string[] = [];
    const examTipLines: string[] = [];
    const exampleLines: string[] = [];
    const diagramLines: string[] = [];
    const codeBlocks: string[][] = [];
    let activeCodeBlock: string[] | null = null;
    let codeBraceDepth = 0;
    let inExamQuestions = false;
    let inTable = false;
    let lastSink: "prose" | "examTip" | "example" | null = null;

    for (let idx = 0; idx < rawBody.length; idx++) {
      const line = rawBody[idx].trim();
      if (!line || isBoilerplateOrMetadata(line)) {
        inTable = false;
        continue;
      }

      if (/^Likely Exam Questions/i.test(line)) {
        inExamQuestions = true;
        inTable = false;
        activeCodeBlock = null;
        codeBraceDepth = 0;
        lastSink = null;
        continue;
      }
      if (/^(?:Last-Minute Revision Sheet|Practical Outcomes Checklist)/i.test(line)) {
        break;
      }
      if (inExamQuestions) {
        if (/^(?:\d+\.|[•\-])/.test(line)) {
          examTipLines.push(line.replace(/^\d+\.\s*/, ""));
        } else if (examTipLines.length > 0 && !/^(?:UNIT|CHAPTER|\d+\.\d+)/i.test(line)) {
          examTipLines[examTipLines.length - 1] += " " + line;
        }
        continue;
      }

      if (isDiagramLine(line)) {
        diagramLines.push(rawBody[idx]);
        activeCodeBlock = null;
        codeBraceDepth = 0;
        inTable = false;
        lastSink = null;
        continue;
      }

      if (isCodeStartLine(line) || (activeCodeBlock && (codeBraceDepth > 0 || isCodeContinuationLine(line)))) {
        if (!activeCodeBlock) {
          activeCodeBlock = [];
          codeBlocks.push(activeCodeBlock);
        }
        activeCodeBlock.push(rawBody[idx]);
        const opens = (line.match(/\{/g) || []).length;
        const closes = (line.match(/\}/g) || []).length;
        codeBraceDepth = Math.max(0, codeBraceDepth + opens - closes);
        inTable = false;
        lastSink = null;
        continue;
      } else {
        activeCodeBlock = null;
        codeBraceDepth = 0;
      }

      if (isTableHeaderLine(line)) {
        inTable = true;
        lastSink = null;
        continue;
      }

      const startsMarker =
        /^(?:•|\-|\d+\.\d+|\d+[\.\)]|DEFINITION\s*[-:]|EXAM TIP\s*:|REAL-LIFE EXAMPLE\s*:|FAMOUS CASE\s*:|How to prevent|Rules\s*:|Uses\s*:)/i.test(
          line
        );

      if (inTable) {
        if (startsMarker || /^(?:Seed phrase|Other common|Other standards|Why this design|The first block)/i.test(line)) {
          inTable = false;
        } else {
          continue;
        }
      }

      if (/^(?:•\s*)?EXAM TIP\s*:/i.test(line)) {
        examTipLines.push(line.replace(/^(?:•\s*)?EXAM TIP\s*:\s*/i, ""));
        lastSink = "examTip";
        continue;
      }
      if (/^(?:•\s*)?(?:REAL-LIFE EXAMPLE|FAMOUS CASE)\s*:/i.test(line)) {
        exampleLines.push(line);
        lastSink = "example";
        continue;
      }

      // Join wrapped lines cleanly, including after abbreviations like "e.g." or unclosed "("
      if (!startsMarker && !isBareHeadingLine(line)) {
        if (
          lastSink === "examTip" &&
          examTipLines.length > 0 &&
          endsWithContinuationMarker(examTipLines[examTipLines.length - 1])
        ) {
          examTipLines[examTipLines.length - 1] = `${examTipLines[examTipLines.length - 1]} ${line}`.replace(
            /\s+/g,
            " "
          );
          continue;
        }
        if (
          lastSink === "example" &&
          exampleLines.length > 0 &&
          endsWithContinuationMarker(exampleLines[exampleLines.length - 1])
        ) {
          exampleLines[exampleLines.length - 1] = `${exampleLines[exampleLines.length - 1]} ${line}`.replace(
            /\s+/g,
            " "
          );
          continue;
        }
        const prev = proseLines[proseLines.length - 1];
        if (lastSink === "prose" && prev && endsWithContinuationMarker(prev) && !isBareHeadingLine(prev)) {
          proseLines[proseLines.length - 1] = `${prev} ${line}`.replace(/\s+/g, " ");
          continue;
        }
      }

      proseLines.push(line);
      lastSink = "prose";
    }

    const codeLines = codeBlocks.find((b) => b.length >= 2) || [];
    return { proseLines, examTipLines, exampleLines, diagramLines, codeLines };
  };

  const generatedTopics: RevisionTopic[] = selectedSections.map((sec, idx) => {
    const cleanTitle = sec.title || `Topic ${idx + 1}`;
    const isSyllabusOutline = isSyllabusOutlineBody(sec.body);
    const { proseLines, examTipLines, exampleLines, diagramLines, codeLines } = reconstructSection(sec.body);

    // Syllabus-only section handling (no prose sentences, only subtopic list)
    if (isSyllabusOutline) {
      const syllabusTopics = sec.body
        .map(cleanProseFormatting)
        .filter((l) => l.length >= 3 && !isBoilerplateOrMetadata(l));

      const joinedTopics =
        syllabusTopics.length > 1
          ? `${syllabusTopics.slice(0, -1).join(", ")}, and ${syllabusTopics[syllabusTopics.length - 1]}`
          : syllabusTopics[0] || cleanTitle;

      const definition = `${cleanTitle} covers ${syllabusTopics.length} syllabus topics: ${joinedTopics}.\n\nExam preparation tip: Prepare a crisp definition, block diagram, and 1 real example for each listed subtopic (or paste detailed lecture notes / add a Gemini API key in Settings for full explanations).`;
      const key_points = syllabusTopics.slice(0, 5);
      const diagram = generateDynamicDiagram(cleanTitle, key_points, joinedTopics, undefined, null);
      const examples = generateDynamicExamples(cleanTitle, `${cleanTitle}\n${joinedTopics}`, domain);

      return {
        id: `topic-${idx + 1}`,
        topic: cleanTitle,
        importance: (idx < 2 ? 5 : 4) as 4 | 5,
        gtuYieldLabel: idx === 0 ? "GTU Syllabus High-Yield" : "Syllabus Outline",
        definition,
        diagram,
        examples,
        key_points: key_points.length > 0 ? key_points : [cleanTitle],
        formula_or_code: null,
        remember_this: generateMemoryTrick(cleanTitle, key_points, null, false, [definition]),
        reality_check: generateRealityCheck(cleanTitle, domain, []),
        exam_tip: `Break ${cleanTitle} into its ${syllabusTopics.length} listed subtopics and write 3–4 bullet points plus a neat diagram for each.`,
        source_quote: sec.body[0] || cleanTitle,
      };
    }

    const substantiveLines = proseLines
      .filter((l) => !isBareHeadingLine(l))
      .map(cleanProseFormatting)
      .filter((l) => l.length > 14);

    const cleanBodyText = substantiveLines.join(" ");
    const sentences = substantiveLines
      .flatMap((l) => splitSentencesSafely(l))
      .map((s) => stripBalancedInlineIntro(s.trim()))
      .filter((s) => s.length > 16 && !/^•/.test(s));

    const explicitDefinitions = proseLines
      .filter((l) => /^(?:•\s*)?DEFINITION\s*[-–:]/i.test(l))
      .map(cleanProseFormatting)
      .filter((l) => l.length > 16);

    const generalDefinitions = sentences.filter((s) => {
      const l = s.toLowerCase();
      return (
        l.includes(" is a ") ||
        l.includes(" is an ") ||
        l.includes(" are ") ||
        l.includes(" refers to ") ||
        l.includes(" means ") ||
        l.includes(" consists of ") ||
        l.includes(" provides ") ||
        l.includes(" guarantees ") ||
        l.includes(" situation where ") ||
        l.includes("can arise") ||
        l.includes("conditions hold") ||
        l.includes("encloses ") ||
        l.includes("same class")
      );
    });

    const mechanismSentences = sentences.filter((s) => {
      const l = s.toLowerCase();
      return (
        l.includes("works by") ||
        l.includes("operates") ||
        l.includes("uses ") ||
        l.includes("executes") ||
        l.includes("handles") ||
        l.includes("implements") ||
        l.includes("allows") ||
        l.includes("ensures") ||
        l.includes("whereas") ||
        l.includes("in contrast") ||
        l.includes("subclass")
      );
    });

    const answerParagraphs: string[] = [];
    const isComparison = /\b(?:vs|versus|difference|comparison)\b/i.test(cleanTitle);

    const primaryDef = isComparison
      ? substantiveLines[0] || explicitDefinitions[0] || generalDefinitions[0] || ""
      : explicitDefinitions[0] ||
        substantiveLines.find(
          (l) =>
            l.length <= 240 &&
            (l.includes(" is a ") ||
              l.includes(" is an ") ||
              l.includes(" refers to ") ||
              l.includes(" situation where ") ||
              l.includes(" same class") ||
              l.includes("Encloses"))
        ) ||
        generalDefinitions[0] ||
        sentences[0] ||
        substantiveLines[0] ||
        "";

    if (primaryDef) {
      answerParagraphs.push(primaryDef);
    }

    if (isComparison && substantiveLines.length >= 2) {
      const secondSide = substantiveLines.find(
        (l) => l !== primaryDef && !primaryDef.toLowerCase().includes(l.toLowerCase().slice(0, 30))
      );
      if (secondSide) answerParagraphs.push(secondSide);
    } else {
      const secondDef =
        explicitDefinitions[1] ||
        mechanismSentences.find((m) => m !== primaryDef) ||
        generalDefinitions.find((g) => g !== primaryDef) ||
        sentences[1];
      if (
        secondDef &&
        secondDef.toLowerCase() !== primaryDef.toLowerCase() &&
        !primaryDef.toLowerCase().includes(secondDef.toLowerCase().slice(0, 30))
      ) {
        answerParagraphs.push(secondDef);
      }
    }

    let definition = answerParagraphs
      .map((p) => {
        const trimmed = p.replace(/[:\-–—\s]+$/, "").trim();
        return /[.!?]$/.test(trimmed) ? trimmed : `${trimmed}.`;
      })
      .join("\n\n");

    if (definition.length < 25) {
      definition =
        substantiveLines[0] ||
        `${cleanTitle}: Review the core definition, rules, and practical example from your notes.`;
    }

    // Key points (complete sentences/clauses; split multi-sentence blocks cleanly if only 1 line)
    const primaryFirstSentence = (answerParagraphs[0] || "").toLowerCase().slice(0, 40);
    let key_points = substantiveLines
      .filter(
        (l) =>
          l.length > 18 &&
          !l.toLowerCase().startsWith(primaryFirstSentence) &&
          !/[{}]|;\s*(?:\/\/|$)|msg\.sender|address\(/i.test(l)
      )
      .slice(0, 4);

    if (key_points.length < 2 && sentences.length >= 2) {
      key_points = sentences
        .filter((s) => !/[{}]|msg\.sender/i.test(s))
        .slice(0, 4);
    } else if (key_points.length === 0) {
      key_points = substantiveLines
        .filter((l) => !/[{}]|;\s*(?:\/\/|$)|msg\.sender/i.test(l))
        .slice(0, 4);
    }
    if (key_points.length === 0) {
      key_points = [answerParagraphs[0] || definition];
    }

    let formula_or_code: string | null = null;
    if (codeLines.length >= 2) {
      formula_or_code = codeLines.slice(0, 14).join("\n");
    } else {
      formula_or_code = extractFormulaFromText([...substantiveLines, ...sec.body]);
    }

    const extractedDiagram =
      diagramLines.length >= 2 && diagramLines.length <= 14 ? diagramLines.join("\n") : undefined;
    const diagram = generateDynamicDiagram(
      cleanTitle,
      key_points,
      cleanBodyText,
      extractedDiagram,
      formula_or_code
    );

    const examples = generateDynamicExamples(
      cleanTitle,
      [...exampleLines, ...substantiveLines].join("\n"),
      domain
    );

    const remember_this = generateMemoryTrick(
      cleanTitle,
      key_points,
      formula_or_code,
      isComparison,
      answerParagraphs
    );
    const reality_check = generateRealityCheck(cleanTitle, domain, mechanismSentences);

    const cleanTopicShort = cleanTitle.replace(/^(?:units?|chapters?|modules?)\s*[\d&\s]+[:\s]*/i, "").trim();
    let exam_tip = "";
    if (examTipLines.length > 0) {
      exam_tip = examTipLines.slice(0, 2).join("\n• ");
      if (examTipLines.length > 1) exam_tip = `Likely GTU Focus:\n• ${exam_tip}`;
    } else if (isComparison) {
      exam_tip = `Draw a neat 2-column comparison table (4–5 points) plus 1 example for ${cleanTopicShort} — GTU awards full marks for side-by-side differences.`;
    } else if (formula_or_code) {
      exam_tip = `Write the exact formula/syntax cleanly and trace 1 sample input/output step-by-step — GTU reserves 4–7 Apply marks for working snippets on ${cleanTopicShort}.`;
    } else {
      exam_tip = `Start with the textbook definition of ${cleanTopicShort}, draw a labeled block/flow diagram, and list 3–4 bulleted points for full GTU marks.`;
    }

    const bestSourceQuote =
      explicitDefinitions[0] || generalDefinitions[0] || substantiveLines[0] || cleanTitle;

    const importance = (idx === 0 ? 5 : idx === 1 ? 5 : ((4 - (idx % 2)) as 3 | 4)) as 3 | 4 | 5;
    const gtuYieldLabel =
      idx === 0
        ? "GTU 7 Marks Guaranteed"
        : idx === 1
        ? "GTU 7 Marks Distinction Table"
        : idx % 2 === 0
        ? "GTU 4/7 Marks Architecture"
        : "3-Mark Definition";

    return {
      id: `topic-${idx + 1}`,
      topic: cleanTitle,
      importance,
      gtuYieldLabel,
      definition,
      diagram,
      examples,
      key_points,
      formula_or_code,
      remember_this,
      reality_check,
      exam_tip,
      source_quote: bestSourceQuote,
    };
  });

  let questionTargetCount = 5;
  if (durationMinutes === 30) questionTargetCount = 8;
  if (durationMinutes === 60) questionTargetCount = 12;

  const generatedQuestions = generateAccurateQuestions(
    generatedTopics,
    domain,
    Math.max(questionTargetCount, generatedTopics.length * 2)
  );

  return {
    topics: generatedTopics,
    questions: generatedQuestions,
    isFallback: true,
    engine: "fallback",
    fallbackReason: metadata?.fallbackReason,
    warnings: metadata?.warnings,
  };
}

const SYSTEM_PROMPT = `You are a friendly, senior GTU (Gujarat Technological University) Diploma IT professor and lead software engineer helping a student revise the night before their exam.
Target student: Student revising under exam crunch.
Language: Simple, crystal-clear English.
Tone: Encouraging, direct, exam-focused, strictly grounded in the provided notes.
Grounding: STRICTLY base all content on the provided study notes (never hallucinate unrelated facts).

CRITICAL REQUIREMENTS FOR TOPICS:
1. ONLY extract curriculum Units, Chapters, Q&A concepts, and technical topics.
2. NEVER include term dates, exam dates, circular numbers, credit schemes, or university administrative headers as topics.
3. "definition": Provide a well-formatted, exam-ready student answer (2 short paragraphs separated by \\n\\n: core definition first, then mechanism/key distinction). Never paste raw tables or broken line wraps.
4. "diagram": Provide a clear, clean ASCII architecture diagram, comparison table, or workflow flowchart using boxes (┌─┐, │, └─┘) and arrows (──>, ▼) without cutting words mid-word.
5. "examples": Provide an array of 2 to 3 concrete, subject-appropriate real-world examples (match the subject domain; no generic filler).
6. "key_points": Provide 3 to 5 complete, self-contained sentences for scoring full marks (no bare headings or truncated fragments).
7. "formula_or_code": Exact formula/equation or working code snippet if present in notes, otherwise null.
8. "remember_this" & "reality_check": Write directly without repeating "Memory Trick:" or "Reality Check:" prefixes.

CRITICAL REQUIREMENTS FOR QUESTIONS:
1. Every question's "topic" MUST exactly match one of the topic strings in "topics".
2. "options" MUST contain exactly 4 distinct, plausible choices (no duplicates, no "Option A" placeholders).
3. "answerIndex" MUST be an integer 0, 1, 2, or 3 balanced across questions.
4. Include verbatim "source_quote" from the notes and a clear "explanation".

You must output valid, pure JSON without extra markdown explanations.`;

/**
 * Robustly extracts and parses JSON from Gemini output even when wrapped in fences,
 * surrounded by prose, or containing trailing commas.
 */
export function extractAndParseJSON(text: string): any {
  if (!text || typeof text !== "string") {
    throw new Error("Empty response text from Gemini");
  }

  let cleaned = text.trim();
  const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch && fenceMatch[1]) {
    cleaned = fenceMatch[1].trim();
  }

  // Extract balanced outermost JSON object
  const firstBrace = cleaned.indexOf("{");
  if (firstBrace !== -1) {
    let depth = 0;
    let inString = false;
    let escaped = false;
    let endBrace = -1;

    for (let i = firstBrace; i < cleaned.length; i++) {
      const ch = cleaned[i];
      if (escaped) {
        escaped = false;
        continue;
      }
      if (ch === "\\" && inString) {
        escaped = true;
        continue;
      }
      if (ch === '"') {
        inString = !inString;
        continue;
      }
      if (!inString) {
        if (ch === "{") depth++;
        else if (ch === "}") {
          depth--;
          if (depth === 0) {
            endBrace = i;
            break;
          }
        }
      }
    }

    if (endBrace !== -1) {
      cleaned = cleaned.slice(firstBrace, endBrace + 1);
    }
  }

  try {
    return JSON.parse(cleaned);
  } catch {
    // Repair common trailing commas before } or ]
    const repaired = cleaned.replace(/,\s*([}\]])/g, "$1");
    return JSON.parse(repaired);
  }
}

function classifyGeminiError(err: unknown): { code: GeminiErrorCode; statusCode: number; message: string } {
  if (err instanceof GeminiPipelineError) {
    return { code: err.code, statusCode: err.statusCode, message: err.message };
  }

  const rawMsg = err instanceof Error ? err.message : String(err || "Unknown error");
  const lower = rawMsg.toLowerCase();

  if (
    lower.includes("api_key_invalid") ||
    lower.includes("api key not valid") ||
    lower.includes("invalid api key") ||
    lower.includes("permission_denied") ||
    lower.includes("401") ||
    lower.includes("403")
  ) {
    return {
      code: "INVALID_API_KEY",
      statusCode: 401,
      message: "Invalid or unauthorized Gemini API key. Check or clear your key in Desk Settings.",
    };
  }

  if (lower.includes("429") || lower.includes("quota") || lower.includes("resource_exhausted") || lower.includes("rate limit")) {
    return {
      code: "RATE_LIMIT",
      statusCode: 429,
      message: "Gemini API rate limit or quota exceeded. Wait briefly or clear your custom key to use the built-in engine.",
    };
  }

  if (lower.includes("timeout") || lower.includes("timed out") || lower.includes("abort")) {
    return {
      code: "TIMEOUT",
      statusCode: 504,
      message: "Gemini API request timed out while generating your revision sprint.",
    };
  }

  if (err instanceof SyntaxError || lower.includes("json") || lower.includes("malformed") || lower.includes("invalid structure")) {
    return {
      code: "MALFORMED_RESPONSE",
      statusCode: 502,
      message: "Gemini returned a malformed or incomplete JSON response.",
    };
  }

  if (lower.includes("fetch failed") || lower.includes("enotfound") || lower.includes("econn") || lower.includes("network")) {
    return {
      code: "NETWORK",
      statusCode: 502,
      message: "Network error reaching the Gemini API.",
    };
  }

  return {
    code: "UPSTREAM_ERROR",
    statusCode: 502,
    message: `Gemini API failed: ${rawMsg.slice(0, 140)}`,
  };
}

function prepareMaterialForGemini(rawMaterial: string): string {
  const filteredLines = rawMaterial
    .split("\n")
    .map((l) => l.trimEnd())
    .filter((l) => l.trim().length > 0 && !isBoilerplateOrMetadata(l));
  const cleaned = filteredLines.join("\n").trim();
  const base = cleaned.length >= 30 ? cleaned : rawMaterial.trim();
  if (base.length <= MAX_GEMINI_INPUT_CHARS) return base;
  return `${base.slice(0, MAX_GEMINI_INPUT_CHARS)}\n\n[Truncated for token limit]`;
}

function alignTopicName(rawTopic: string, validTopics: RevisionTopic[]): string {
  if (validTopics.length === 0) return rawTopic;
  const trimmed = (rawTopic || "").trim();
  const exact = validTopics.find((t) => t.topic === trimmed);
  if (exact) return exact.topic;

  const lower = trimmed.toLowerCase();
  const ciMatch = validTopics.find((t) => t.topic.toLowerCase() === lower);
  if (ciMatch) return ciMatch.topic;

  const partial = validTopics.find(
    (t) =>
      lower.length >= 4 &&
      (t.topic.toLowerCase().includes(lower) || lower.includes(t.topic.toLowerCase()))
  );
  return partial ? partial.topic : validTopics[0].topic;
}

function validateAndNormalizeGeminiPayload(
  parsed: any,
  domain: SubjectDomain,
  targetQuestionCount: number
): { topics: RevisionTopic[]; questions: QuizQuestion[]; warnings: string[] } {
  if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.topics) || parsed.topics.length === 0) {
    throw new GeminiPipelineError("Gemini returned no valid topics.", "MALFORMED_RESPONSE", 502);
  }

  const warnings: string[] = [];
  const topics: RevisionTopic[] = [];

  for (let i = 0; i < parsed.topics.length; i++) {
    const raw = parsed.topics[i];
    if (!raw || typeof raw !== "object") continue;

    const rawTitle = typeof raw.topic === "string" ? raw.topic.trim() : "";
    if (!rawTitle || isBoilerplateOrMetadata(rawTitle)) continue;

    const cleanTitle = cleanTopicTitle(rawTitle);
    const keyPoints = Array.isArray(raw.key_points)
      ? raw.key_points
          .filter((p: unknown): p is string => typeof p === "string" && p.trim().length > 6)
          .map((p: string) => p.trim())
      : [];

    const definition =
      typeof raw.definition === "string" && raw.definition.trim().length >= 20
        ? raw.definition.trim()
        : keyPoints.length > 0
        ? keyPoints.slice(0, 2).join("\n\n")
        : "";

    if (!definition) continue;

    const finalKeyPoints = keyPoints.length > 0 ? keyPoints.slice(0, 5) : [trimAtWordBoundary(definition, 140)];
    const formulaOrCode =
      typeof raw.formula_or_code === "string" && raw.formula_or_code.trim() && raw.formula_or_code.trim().toLowerCase() !== "null"
        ? raw.formula_or_code.trim()
        : null;

    const rawDiagram =
      typeof raw.diagram === "string" && raw.diagram.trim().length > 15 ? raw.diagram.trim() : undefined;
    const diagram = generateDynamicDiagram(cleanTitle, finalKeyPoints, definition, rawDiagram, formulaOrCode);

    const rawExamples = Array.isArray(raw.examples)
      ? raw.examples.filter((e: unknown): e is string => typeof e === "string" && e.trim().length > 10)
      : [];
    const examples =
      rawExamples.length > 0 ? rawExamples.slice(0, 3) : generateDynamicExamples(cleanTitle, definition, domain);

    const isComparison = /\b(?:vs|versus|difference|comparison)\b/i.test(cleanTitle);
    const rememberThis =
      typeof raw.remember_this === "string" && raw.remember_this.trim().length > 8
        ? raw.remember_this.replace(/^Memory Trick:\s*/i, "").trim()
        : generateMemoryTrick(cleanTitle, finalKeyPoints, formulaOrCode, isComparison, [definition]);

    const realityCheck =
      typeof raw.reality_check === "string" && raw.reality_check.trim().length > 8
        ? raw.reality_check.replace(/^Reality Check:\s*/i, "").trim()
        : generateRealityCheck(cleanTitle, domain, []);

    const examTip =
      typeof raw.exam_tip === "string" && raw.exam_tip.trim().length > 8
        ? raw.exam_tip.trim()
        : `Write a crisp definition, neat diagram, and 3–4 bullet points for ${cleanTitle}.`;

    const sourceQuote =
      typeof raw.source_quote === "string" && raw.source_quote.trim().length > 5
        ? raw.source_quote.trim()
        : trimAtWordBoundary(definition, 110);

    topics.push({
      id: typeof raw.id === "string" && raw.id.trim() ? raw.id.trim() : `topic-${topics.length + 1}`,
      topic: cleanTitle,
      importance: Math.min(5, Math.max(1, Number(raw.importance) || 4)) as 1 | 2 | 3 | 4 | 5,
      gtuYieldLabel:
        typeof raw.gtuYieldLabel === "string" && raw.gtuYieldLabel.trim()
          ? raw.gtuYieldLabel.trim()
          : topics.length < 2
          ? "GTU 7 Marks Guaranteed"
          : "4-Mark Core Concept",
      definition,
      diagram,
      examples,
      key_points: finalKeyPoints,
      formula_or_code: formulaOrCode,
      remember_this: rememberThis,
      reality_check: realityCheck,
      exam_tip: examTip,
      source_quote: sourceQuote,
    });
  }

  if (topics.length === 0) {
    throw new GeminiPipelineError("Gemini response contained no usable curriculum topics.", "MALFORMED_RESPONSE", 502);
  }

  const rawQuestions = Array.isArray(parsed.questions) ? parsed.questions : [];
  const validQuestions: QuizQuestion[] = [];

  for (let i = 0; i < rawQuestions.length; i++) {
    const q = rawQuestions[i];
    if (!q || typeof q !== "object") continue;
    const qText = typeof q.question === "string" ? q.question.trim() : "";
    if (qText.length < 10) continue;

    if (!Array.isArray(q.options) || q.options.length !== 4) continue;
    const opts = q.options.map((o: unknown) => (typeof o === "string" ? o.trim() : ""));
    if (opts.some((o: string) => o.length === 0)) continue;
    const uniqueOpts = new Set(opts.map(normalizeOptionForComparison));
    if (uniqueOpts.size !== 4) continue;

    const ansIdx = Number(q.answerIndex);
    if (!Number.isInteger(ansIdx) || ansIdx < 0 || ansIdx > 3) continue;

    const alignedTopic = alignTopicName(typeof q.topic === "string" ? q.topic : "", topics);
    const difficulty = q.difficulty === "Easy" || q.difficulty === "Medium" || q.difficulty === "Hard" ? q.difficulty : "Medium";

    validQuestions.push({
      id: typeof q.id === "string" && q.id.trim() ? q.id.trim() : `q-${validQuestions.length + 1}`,
      topic: alignedTopic,
      difficulty,
      question: qText,
      options: [opts[0], opts[1], opts[2], opts[3]],
      answerIndex: ansIdx,
      explanation:
        typeof q.explanation === "string" && q.explanation.trim().length > 8
          ? q.explanation.trim()
          : `Correct answer: ${opts[ansIdx]}`,
      source_quote:
        typeof q.source_quote === "string" && q.source_quote.trim().length > 5
          ? q.source_quote.trim()
          : topics.find((t) => t.topic === alignedTopic)?.source_quote || opts[ansIdx],
    });
  }

  let finalQuestions = validQuestions;
  if (finalQuestions.length === 0) {
    warnings.push("Gemini questions were missing or malformed; generated source-grounded fallback MCQs.");
    finalQuestions = generateAccurateQuestions(topics, domain, targetQuestionCount);
  }

  return { topics, questions: finalQuestions, warnings };
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`Gemini request timed out after ${timeoutMs}ms`)), timeoutMs);
  });
  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/**
 * Main Revision Sprint Generation Pipeline.
 * Uses Gemini API when key is present with timeouts, schema validation, and explicit error reporting;
 * falls back reliably to the deterministic local engine when no key is set or server key fails transiently.
 */
export async function runGeminiSprintPipeline(
  params: GenerateSprintParams
): Promise<GenerateSprintResult> {
  const apiKey = (params.apiKey || process.env.GEMINI_API_KEY || "").trim();
  const domain = detectSubjectDomain(params.rawMaterial);

  if (!apiKey) {
    return {
      ...extractBookOrSyllabusTopics(params.rawMaterial, params.durationMinutes, params.syllabusOrMarks),
      engine: "fallback",
      isFallback: true,
    };
  }

  let topicTargetCount = 4;
  let questionTargetCount = 5;
  if (params.durationMinutes === 30) {
    topicTargetCount = 6;
    questionTargetCount = 8;
  } else if (params.durationMinutes === 60) {
    topicTargetCount = 9;
    questionTargetCount = 12;
  }

  const sanitizedMaterial = prepareMaterialForGemini(params.rawMaterial);
  const prompt = `${SYSTEM_PROMPT}

STUDENT SPRINT DURATION: ${params.durationMinutes} Minutes
TARGET TOPIC COUNT: EXACTLY ${topicTargetCount} top topics (ranked by importance to guarantee passing marks)
TARGET MCQ COUNT: EXACTLY ${questionTargetCount} questions

${params.syllabusOrMarks ? `STUDENT SYLLABUS / MARKS DISTRIBUTION:\n${params.syllabusOrMarks}\nUse this syllabus to prioritize and rank topics that carry highest marks!\n` : ""}

STUDENT STUDY NOTES (MATERIAL):
"""
${sanitizedMaterial}
"""

JSON RESPONSE SCHEMA:
{
  "topics": [
    {
      "id": "t1",
      "topic": "...",
      "importance": 5,
      "gtuYieldLabel": "GTU 7 Marks Guaranteed",
      "definition": "Paragraph 1...\\n\\nParagraph 2...",
      "diagram": "┌──────────┐\\n│ Component│\\n└──────────┘",
      "examples": ["Example 1...", "Example 2..."],
      "key_points": ["Complete point 1.", "Complete point 2.", "Complete point 3."],
      "formula_or_code": "... or null",
      "remember_this": "...",
      "reality_check": "...",
      "exam_tip": "...",
      "source_quote": "..."
    }
  ],
  "questions": [
    {
      "id": "q1",
      "topic": "...",
      "difficulty": "Easy",
      "question": "...",
      "options": ["A", "B", "C", "D"],
      "answerIndex": 0,
      "explanation": "...",
      "source_quote": "..."
    }
  ]
}`;

  const timeoutMs = params.timeoutMs ?? DEFAULT_GEMINI_TIMEOUT_MS;
  const createModel =
    params.modelFactory ||
    ((key: string, modelName: string): GeminiModelLike => {
      const genAI = new GoogleGenerativeAI(key);
      return genAI.getGenerativeModel({
        model: modelName,
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.2,
        },
      });
    });

  let lastClassified: { code: GeminiErrorCode; statusCode: number; message: string } | null = null;
  const modelErrors: string[] = [];

  for (const modelName of CANDIDATE_GEMINI_MODELS) {
    try {
      const model = createModel(apiKey, modelName);
      const response = await withTimeout(model.generateContent(prompt), timeoutMs);
      const text = response?.response?.text?.() || "";
      if (!text.trim()) {
        throw new GeminiPipelineError(`Model ${modelName} returned an empty response.`, "EMPTY_RESPONSE", 502);
      }
      const parsed = extractAndParseJSON(text);
      const normalized = validateAndNormalizeGeminiPayload(parsed, domain, questionTargetCount);

      return {
        topics: normalized.topics,
        questions: normalized.questions,
        isFallback: false,
        engine: "gemini",
        modelUsed: modelName,
        warnings: normalized.warnings.length > 0 ? normalized.warnings : undefined,
      };
    } catch (err) {
      const classified = classifyGeminiError(err);
      lastClassified = classified;
      modelErrors.push(`${modelName}: ${classified.code}`);
      console.error(`[ExamPulse AI] ${modelName} failed (${classified.code}): ${classified.message}`);

      // Do not waste extra calls across fallback models if the API key itself is invalid
      if (classified.code === "INVALID_API_KEY") {
        break;
      }
    }
  }

  const finalError = lastClassified || {
    code: "UPSTREAM_ERROR" as GeminiErrorCode,
    statusCode: 502,
    message: "All Gemini models failed to generate a valid sprint.",
  };

  if (params.strictCustomKey) {
    throw new GeminiPipelineError(finalError.message, finalError.code, finalError.statusCode);
  }

  const fallbackResult = extractBookOrSyllabusTopics(
    params.rawMaterial,
    params.durationMinutes,
    params.syllabusOrMarks,
    {
      fallbackReason: `${finalError.code}: ${finalError.message}`,
      warnings: [`Gemini pipeline fell back to local engine (${modelErrors.join(", ")}).`],
    }
  );

  return fallbackResult;
}
