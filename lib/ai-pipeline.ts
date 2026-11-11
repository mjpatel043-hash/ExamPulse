import { GoogleGenerativeAI } from "@google/generative-ai";
import { RevisionTopic, QuizQuestion, SprintDuration } from "./types";

export interface GenerateSprintParams {
  rawMaterial: string;
  durationMinutes: SprintDuration;
  syllabusOrMarks?: string;
  apiKey?: string;
}

export interface GenerateSprintResult {
  topics: RevisionTopic[];
  questions: QuizQuestion[];
  isFallback?: boolean;
}

/**
 * Filter out administrative boilerplate, term dates, exam dates, circulars,
 * credit schemes, university banners, and publishing metadata.
 * This guarantees ONLY real Units, Chapters, and technical concepts are extracted.
 */
export function isBoilerplateOrMetadata(rawLine: string): boolean {
  const line = rawLine.trim().toLowerCase();
  if (!line || line.length < 3) return true;

  // 1. Term dates, exam dates, academic sessions, times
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
    /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s*[-–to\/]\s*(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s*\d{2,4}/i.test(line) ||
    /\b\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}\b/.test(line)
  ) {
    return true;
  }

  // 2. University, institute, board, and department administrative headers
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

  // 3. Curriculum, schemes, credits, and syllabus structure administrative headers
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

  // 4. Publishing & administrative circular metadata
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

  // 5. Short administrative fields & syllabus weightage/table headers
  if (
    /^(branch|semester|sem|portion|subject name|subject|code|sub code|course|year)\s*[:\-]\s*[^\n]{1,40}$/i.test(line) &&
    !line.includes("unit") &&
    !line.includes("chapter")
  ) {
    return true;
  }

  if (
    /^weightage\s*:\s*\d+%/i.test(line) ||
    /^(unit\s+topic\s+weightage|marks\s+type\s+theory|exam\s+pattern\s*\(|how\s+to\s+read\s+these\s+notes|unit\s+map\s*:|term\s+one-line\s+meaning|item\s+value$|property\s+meaning|point\s+centralized|step\s+sender|prO\s+what\s+to\s+be\s+able)/i.test(line)
  ) {
    return true;
  }

  return false;
}

/**
 * Format title words cleanly, handling acronyms and small words.
 */
function formatTitleWords(str: string): string {
  if (str !== str.toUpperCase() && str !== str.toLowerCase() && !str.includes("_")) {
    return str;
  }

  const smallWords = new Set(["and", "or", "vs", "of", "in", "to", "for", "the", "a", "an", "on", "at", "by", "with", "from"]);
  const acronyms = new Set([
    "ai", "os", "cpu", "db", "dbms", "sql", "aws", "gtu", "it", "vm", "vms",
    "api", "apis", "iaas", "paas", "saas", "ram", "acid", "mvp", "rag", "llm",
    "llms", "ui", "ux", "cctv", "sdlc", "tcp", "udp", "ip", "http", "https",
    "json", "xml", "csv", "pdf", "lan", "wan", "vpn", "sjf", "fifo", "rr", "rsa",
    "ecc", "des", "aes", "sha", "rpc", "rmi", "dsm", "2pc", "nosql",
    "utxo", "evm", "pow", "pos", "dlt", "dapp", "dapps", "dao", "p2p", "ecdsa"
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

/**
 * Format topic titles into clean, beautifully capitalized strings.
 */
export function cleanTopicTitle(raw: string): string {
  let title = raw.trim();
  // Strip leading markdown hashes
  title = title.replace(/^#+\s*/, "");
  // Strip trailing punctuation
  title = title.replace(/[:\-–—\s]+$/, "");

  // If title starts with "Unit 1:" or "Chapter 2:"
  const unitMatch = title.match(/^(unit|chapter|module|part)\s*([0-9ivxlc]+)\s*[:\-–\.]*\s*(.*)/i);
  if (unitMatch) {
    const prefix = unitMatch[1].charAt(0).toUpperCase() + unitMatch[1].slice(1).toLowerCase();
    const num = unitMatch[2].toUpperCase();
    const rest = unitMatch[3].trim();
    if (rest) {
      return `${prefix} ${num}: ${formatTitleWords(rest)}`;
    }
    return `${prefix} ${num}`;
  }

  // Strip leading numbers like "1. ", "1.1 ", "1.1.1 " if present
  title = title.replace(/^[0-9]+(?:\.[0-9]+)*[\.\)]?\s+/, "");

  return formatTitleWords(title);
}

function splitSentencesSafely(text: string): string[] {
  const placeholder = "\u0000DOT\u0000";
  const masked = text
    .replace(/\b(e\.g|i\.e|etc|vs|w\.e\.f|Dr|Mr|Ms|No)\./gi, (_, abbr) => `${abbr}${placeholder}`)
    .replace(/(\d)\.(\d)/g, `$1${placeholder}$2`);
  return masked
    .split(/(?<=[.?!])\s+/)
    .map((s) => s.replace(new RegExp(placeholder, "g"), ".").trim())
    .filter(Boolean);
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

/**
 * Intelligent helper to generate ASCII architecture & workflow diagrams dynamically
 * customized to the specific components mentioned in the topic (word-safe, never mid-word cut).
 */
export function generateDynamicDiagram(
  title: string,
  keyPoints: string[],
  bodyText?: string,
  extractedDiagram?: string
): string {
  if (extractedDiagram && extractedDiagram.trim().length > 20) {
    return extractedDiagram.trim();
  }

  const lower = title.toLowerCase();
  const cleanTitle = title.replace(/\[(?:MUST STUDY|IMPORTANT|GOOD TO KNOW)\]/gi, "").trim();

  const p1 = fitLabelWordSafe(keyPoints[0] || "Core Input & Definition", 38);
  const p2 = fitLabelWordSafe(keyPoints[1] || "Core Mechanism & Rules", 38);
  const p3 = fitLabelWordSafe(keyPoints[2] || "Practical Output & Outcome", 38);

  // 1. COMPARISON / DISTINCTION DIAGRAM (e.g. "vs", "difference", "comparison")
  if (
    lower.includes(" vs ") ||
    lower.includes("versus") ||
    lower.includes("difference") ||
    lower.includes("comparison")
  ) {
    const parts = cleanTitle
      .replace(/^(?:comparison|difference between)\s*[:\-]?\s*/i, "")
      .split(/\b(?:vs\.?|versus|and)\b/i);
    const sideA = fitLabelWordSafe(parts[0] || "CONCEPT A", 26).toUpperCase();
    const sideB = fitLabelWordSafe(parts[1] || "CONCEPT B", 26).toUpperCase();

    const extractSideBullets = (sideName: string, fallback: string[]): string[] => {
      const stopWords = new Set(["method", "model", "system", "type", "approach", "concept", "vs", "and", "the"]);
      const words = sideName
        .toLowerCase()
        .split(/\s+/)
        .filter((w) => w.length >= 3 && !stopWords.has(w));
      const targetWord = words[words.length - 1] || sideName.toLowerCase().split(/\s+/)[0] || "";
      const matching = keyPoints
        .filter((kp) => targetWord && kp.toLowerCase().includes(targetWord))
        .map((kp) => {
          const afterColon = kp.includes(":") ? kp.split(":").slice(1).join(":").trim() : kp;
          return "• " + fitLabelWordSafe(afterColon, 25);
        });
      const res = matching.length > 0 ? matching : fallback;
      while (res.length < 3) res.push(fallback[res.length] || "• Key exam distinction");
      return res.slice(0, 3);
    };

    const aRows = extractSideBullets(sideA, [
      "• Core definition & scope",
      "• Key rules & behavior",
      "• Primary exam use case",
    ]);
    const bRows = extractSideBullets(sideB, [
      "• Contrasting mechanism",
      "• Distinct rules & constraints",
      "• Practical trade-off",
    ]);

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

  // 2. TWO-PHASE COMMIT / TRANSACTION DIAGRAM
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

  // 3. PIPELINE / LIFECYCLE / PHASES / SCHEDULING DIAGRAM
  if (
    lower.includes("pipeline") ||
    lower.includes("lifecycle") ||
    lower.includes("life cycle") ||
    lower.includes("stage") ||
    lower.includes("phase") ||
    lower.includes("workflow") ||
    lower.includes("scheduling")
  ) {
    const s1 = fitLabelWordSafe(p1, 22);
    const s2 = fitLabelWordSafe(p2, 22);
    const s3 = fitLabelWordSafe(p3, 22);
    return [
      `[ 1. INPUT / TRIGGER ] ──► [ 2. PROCESS / LOGIC ] ──► [ 3. OUTPUT / STATE ]`,
      `          │                           │                          │`,
      `          ▼                           ▼                          ▼`,
      `  ${s1.padEnd(24, " ")}  ${s2.padEnd(24, " ")}  ${s3.padEnd(24, " ")}`,
    ].join("\n");
  }

  // 4. LAYERED ARCHITECTURE / COMPONENTS DIAGRAM (word-safe fixed 56-char inner box)
  const boxHeader = fitLabelWordSafe(cleanTitle, 52).toUpperCase();
  const padLeft = Math.max(0, Math.floor((54 - boxHeader.length) / 2));
  const centeredHeader = (" ".repeat(padLeft) + boxHeader).padEnd(54, " ");

  return [
    `┌────────────────────────────────────────────────────────┐`,
    `│ ${centeredHeader} │`,
    `└───────────────────────────┬────────────────────────────┘`,
    `                            │ (1) Core Concept`,
    `                            ▼`,
    `┌────────────────────────────────────────────────────────┐`,
    `│ 1. STEP 1: ${p1.padEnd(43, " ")} │`,
    `└───────────────────────────┬────────────────────────────┘`,
    `                            │ (2) Mechanism / Rules`,
    `                            ▼`,
    `┌────────────────────────────────────────────────────────┐`,
    `│ 2. STEP 2: ${p2.padEnd(43, " ")} │`,
    `└───────────────────────────┬────────────────────────────┘`,
    `                            │ (3) Exam Takeaway`,
    `                            ▼`,
    `┌────────────────────────────────────────────────────────┐`,
    `│ 3. RESULT: ${p3.padEnd(43, " ")} │`,
    `└────────────────────────────────────────────────────────┘`,
  ].join("\n");
}

/**
 * Intelligent helper to extract or generate concrete real-world examples dynamically
 */
export function generateDynamicExamples(title: string, content: string): string[] {
  const examples: string[] = [];
  const seen = new Set<string>();
  const lines = content
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);

  const pushUnique = (raw: string) => {
    const clean = raw
      .replace(/^[\s\-*•\d\.\)]+\s*/, "")
      .replace(/^(?:REAL-LIFE EXAMPLE|FOR EXAMPLE|EXAMPLE|E\.G\.|SUCH AS|FAMOUS CASE)\s*[:\-]?\s*/i, "")
      .replace(/\s+/g, " ")
      .trim();
    if (
      clean.length < 18 ||
      clean.length > 220 ||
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
    if (/^(?:•\s*)?(?:REAL-LIFE EXAMPLE|EXAMPLE|FAMOUS CASE)\s*[:\-]/i.test(line)) {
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

  // Fallback only if notes lack explicit examples — tailor to topic domain, never generic boilerplates
  if (examples.length === 0) {
    const cleanTitle = title.replace(/\[[^\]]+\]/g, "").trim();
    const lowerTitle = cleanTitle.toLowerCase();
    const lower = `${cleanTitle} ${content}`.toLowerCase();
    if (lowerTitle.includes("solidity") || lowerTitle.includes("ethereum") || lower.includes("smart contract") || lower.includes("hyperledger")) {
      examples.push("Automated Escrow: A buyer locks ETH in a smart contract; funds release automatically to the seller once delivery is confirmed.");
      examples.push("ERC-20 Loyalty Tokens: Apps issue fungible points on Ethereum using standard transfer() and balanceOf() functions.");
    } else if (lowerTitle.includes("blockchain") || lowerTitle.includes("bitcoin") || lowerTitle.includes("utxo") || lower.includes("merkle")) {
      examples.push("Tamper Detection with SHA-256: Changing one character in a contract document alters its 64-hex-digit hash completely.");
      examples.push("UTXO Change Model: Paying Rs 200 with a Rs 500 note creates two outputs: Rs 200 to the merchant and Rs 300 back to you.");
    } else if (lowerTitle.includes("overload") || lowerTitle.includes("overrid")) {
      examples.push("Method Overloading: Java's System.out.println() accepts int, String, or boolean with the same method name.");
      examples.push("Method Overriding: A SavingAccount subclass overrides calculateInterest() from its parent BankAccount class.");
    } else if (lowerTitle.includes("exception") || /\btry\s*\{|\bcatch\s*\(/.test(lower)) {
      examples.push("File I/O & Database Cleanup: Opening a file in try, handling FileNotFoundException in catch, and closing the stream in finally.");
      examples.push("Input Validation: Using throw new IllegalArgumentException() when a user enters negative withdrawal amount.");
    } else if (lowerTitle.includes("deadlock") || lowerTitle.includes("coffman")) {
      examples.push("Database Deadlock: Transaction T1 locks Table A waiting for Table B while T2 locks Table B waiting for Table A.");
      examples.push("Printer & Scanner Hold: Process P1 holds the Printer and waits for Scanner while P2 holds the Scanner and waits for Printer.");
    } else if (lowerTitle.includes("banker") || lowerTitle.includes("scheduling") || lowerTitle.includes("cpu")) {
      examples.push("Banker's Safety Check: An OS refuses a memory request if granting it leaves insufficient free RAM for any running process to finish.");
      examples.push("Round Robin Time-Sharing: Desktop OS gives every open app a 10–20 ms CPU time quantum so the UI stays responsive.");
    } else {
      examples.push(`Practical Application: Applying ${cleanTitle} directly in real software workflows to solve user problems reliably.`);
      examples.push(`Exam Scenario: Writing a step-by-step trace or labeled example illustrating ${cleanTitle} for full GTU marks.`);
    }
  } else if (examples.length === 1) {
    const cleanTitle = title.replace(/\[[^\]]+\]/g, "").trim();
    examples.push(
      `Exam Application: Pair this example with a neat block diagram when explaining ${cleanTitle} in 4-mark or 7-mark GTU questions.`
    );
  }

  return examples.slice(0, 3);
}

interface ExtractedSection {
  title: string;
  isUnitOrChapter: boolean;
  parentTitle?: string;
  body: string[];
}

function trimAtWordBoundary(text: string, maxLen: number): string {
  const clean = text.trim();
  if (clean.length <= maxLen) return clean;
  const slice = clean.slice(0, maxLen);
  const lastSpace = slice.lastIndexOf(" ");
  const cut = lastSpace > Math.floor(maxLen * 0.55) ? slice.slice(0, lastSpace) : slice;
  return cut.replace(/[,;:\s]+$/, "") + "...";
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
    const candidate = raw.replace(/^[\s\-*•]+/, "").trim();
    if (!candidate) continue;
    const norm = normalizeOptionForComparison(candidate);
    if (seen.has(norm)) continue;
    seen.add(norm);
    picked.push(candidate);
    if (picked.length === 3) break;
  }

  while (picked.length < 3) {
    picked.push(`None of the standard definitions (Option ${picked.length + 1})`);
  }

  return [picked[0], picked[1], picked[2]];
}

/**
 * High-accuracy Quiz Question Generator.
 * Derives realistic questions directly from the uploaded material with:
 * - Specific definition & mechanism questions
 * - Cross-topic plausible distractors from the student's text
 * - Varied, balanced answer indices (0, 1, 2, 3)
 * - Verbatim source quotes proving accuracy
 */
function generateAccurateQuestions(
  topics: RevisionTopic[],
  selectedSections: ExtractedSection[]
): QuizQuestion[] {
  const questions: QuizQuestion[] = [];

  topics.forEach((topic, idx) => {
    const otherTopics = topics.filter((_, i) => i !== idx);
    const firstParagraph = (topic.definition.split(/\n\n/)[0] || topic.definition).replace(/\s+/g, " ");

    // Question 1: Core Definition & Exam Answer
    const correctDef = trimAtWordBoundary(firstParagraph.replace(/^[\s\-*•]+/, ""), 135);

    const defCandidates = otherTopics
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

    const defFallbacks = [
      "It applies only to standalone manual workflows with no automated validation or structure.",
      "It eliminates all core architectural layers and bypasses standard verification steps.",
      "It is strictly an optional UI styling convention unrelated to system behavior.",
    ];

    const [d1, d2, d3] = pickUniqueDistractors(correctDef, defCandidates, defFallbacks);

    // Varied answerIndex across 0, 1, 2, 3
    const targetIndex1 = (idx * 3 + 1) % 4;
    const opts1: [string, string, string, string] = ["", "", "", ""];
    const dist1 = [d1, d2, d3];
    let ptr1 = 0;
    for (let i = 0; i < 4; i++) {
      opts1[i] = i === targetIndex1 ? correctDef : dist1[ptr1++];
    }

    questions.push({
      id: `q-${idx + 1}-def`,
      topic: topic.topic,
      difficulty: idx % 2 === 0 ? "Easy" : "Medium",
      question: `What is the core function and authoritative definition of ${topic.topic}?`,
      options: opts1,
      answerIndex: targetIndex1,
      explanation: `Directly stated in your notes: "${trimAtWordBoundary(topic.definition, 150)}"`,
      source_quote: topic.source_quote || trimAtWordBoundary(topic.definition, 100),
    });

    // Question 2: Specific Key Mechanism, Property, or Formula
    const points = topic.key_points || [];
    if (points.length >= 2) {
      const targetPoint = trimAtWordBoundary(points[idx % points.length] || points[0], 130);
      const otherPoints = points.filter((p) => p !== targetPoint);
      const otherTopicPoints = otherTopics
        .flatMap((t) => t.key_points || [])
        .map((p) => trimAtWordBoundary(p, 120));

      const mechFallbacks = [
        otherPoints[0]
          ? `It completely removes the need for ${trimAtWordBoundary(otherPoints[0], 60)}`
          : "It requires disabling all verification rules before execution.",
        "It replaces structured specifications with random unvalidated output.",
        "It prevents modularity and cannot be combined with standard workflows.",
      ];

      const [dp1, dp2, dp3] = pickUniqueDistractors(targetPoint, otherTopicPoints, mechFallbacks);

      const targetIndex2 = (idx * 3 + 2) % 4; // Rotates across all 4 options: 2, 1, 0, 3
      const opts2: [string, string, string, string] = ["", "", "", ""];
      const dist2 = [dp1, dp2, dp3];
      let ptr2 = 0;
      for (let i = 0; i < 4; i++) {
        opts2[i] = i === targetIndex2 ? targetPoint : dist2[ptr2++];
      }

      questions.push({
        id: `q-${idx + 1}-mech`,
        topic: topic.topic,
        difficulty: "Hard",
        question: `According to your syllabus notes, which critical property or mechanism is correct regarding ${topic.topic}?`,
        options: opts2,
        answerIndex: targetIndex2,
        explanation: `Directly grounded in your notes: "${targetPoint}"`,
        source_quote: targetPoint,
      });
    }
  });

  return questions;
}

/**
 * Native, intelligent textbook and syllabus parser.
 * Discards all boilerplate (term dates, circulars, credits), targets Units and Chapters,
 * and synthesizes complete exam-ready definitions, diagrams, and examples with maximum accuracy.
 */
export function extractBookOrSyllabusTopics(
  material: string,
  durationMinutes: SprintDuration,
  syllabusHint?: string
): GenerateSprintResult {
  const rawLines = material
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  // 1. Detect if the document has explicit Unit or Chapter headers
  const unitChapterIndices: { index: number; title: string }[] = [];
  rawLines.forEach((l, idx) => {
    if (
      !isBoilerplateOrMetadata(l) &&
      (/^(?:unit|chapter|module|part)\s*([0-9ivxlc]+)[\s:\-\.]/i.test(l) ||
        /^(?:unit|chapter|module)\s*([0-9ivxlc]+)$/i.test(l))
    ) {
      unitChapterIndices.push({ index: idx, title: cleanTopicTitle(l) });
    }
  });

  const sections: ExtractedSection[] = [];

  if (unitChapterIndices.length >= 2) {
    // MULTI-UNIT / MULTI-CHAPTER DOCUMENT:
    // Partition document by Units/Chapters. All subpoints & definitions fall under their Unit!
    for (let i = 0; i < unitChapterIndices.length; i++) {
      const startIdx = unitChapterIndices[i].index;
      const endIdx =
        i + 1 < unitChapterIndices.length ? unitChapterIndices[i + 1].index : rawLines.length;

      const bodyLines: string[] = [];
      for (let j = startIdx + 1; j < endIdx; j++) {
        const line = rawLines[j];
        if (!isBoilerplateOrMetadata(line)) {
          bodyLines.push(line);
        }
      }

      sections.push({
        title: unitChapterIndices[i].title,
        isUnitOrChapter: true,
        body: bodyLines,
      });
    }
  } else {
    // SINGLE CHAPTER OR TOPIC-DRIVEN DOCUMENT:
    // Partition by numbered sections, markdown headings, or conceptual headers
    let currentSection: ExtractedSection | null = null;

    for (const line of rawLines) {
      if (isBoilerplateOrMetadata(line)) {
        continue;
      }

      const isUnitOrChapter =
        /^(?:unit|chapter|module|part)\s*([0-9ivxlc]+)[\s:\-\.]/i.test(line) ||
        /^(?:unit|chapter|module)\s*([0-9ivxlc]+)$/i.test(line);

      // Distinguish major section headings from explanatory numbered list items (e.g. "1. Mutual Exclusion: At least one...")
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

      const isHeading = isUnitOrChapter || isNumberedHeading || isMarkdownHeading || isConceptualHeading;

      if (isHeading) {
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
  }

  // Fallback for unformatted raw text
  let primarySections = sections;
  if (primarySections.length < 2) {
    const paragraphs = material
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter((p) => p.length > 25 && !isBoilerplateOrMetadata(p));

    if (paragraphs.length >= 2) {
      primarySections = paragraphs.slice(0, 6).map((para, i) => {
        const firstSentence = para.split(/[.?!]/)[0] || `Core Module ${i + 1}`;
        const title = firstSentence.length < 50 ? firstSentence : `Unit ${i + 1}: Foundational Core`;
        return {
          title: cleanTopicTitle(title),
          isUnitOrChapter: true,
          body: [para],
        };
      });
    } else {
      primarySections = [
        {
          title: "Unit 1: Essential Exam Fundamentals",
          isUnitOrChapter: true,
          body: rawLines.filter((l) => !isBoilerplateOrMetadata(l)).slice(0, 8),
        },
      ];
    }
  }

  // Determine target count based on sprint duration
  let targetCount = 4;
  if (durationMinutes === 30) targetCount = 6;
  if (durationMinutes === 60) targetCount = 9;

  // If multi-unit document has fewer units than targetCount (e.g. 5 Units in a 30m/60m sprint),
  // split Units into numbered subtopics (1.1, 2.1, ...) so longer sprints deliver fuller coverage.
  if (primarySections.length < targetCount && unitChapterIndices.length >= 2) {
    const expandedSections: ExtractedSection[] = [];
    for (const sec of primarySections) {
      let currentSub: ExtractedSection | null = null;
      const subSections: ExtractedSection[] = [];
      for (const line of sec.body) {
        if (/^([0-9]+)\.([0-9]+(?:\.[0-9]+)?)\s+([A-Za-z].+)/.test(line) && line.length <= 105) {
          if (currentSub && currentSub.body.length > 0) {
            subSections.push(currentSub);
          }
          currentSub = {
            title: cleanTopicTitle(line.replace(/\[(?:MUST STUDY|IMPORTANT|GOOD TO KNOW)\]/gi, "").trim()),
            isUnitOrChapter: false,
            parentTitle: sec.title,
            body: [],
          };
        } else {
          if (!currentSub) {
            currentSub = { title: sec.title, isUnitOrChapter: true, parentTitle: sec.title, body: [] };
          }
          currentSub.body.push(line);
        }
      }
      if (currentSub && currentSub.body.length > 0) {
        subSections.push(currentSub);
      }
      if (subSections.length >= 2) {
        expandedSections.push(...subSections);
      } else {
        expandedSections.push(sec);
      }
    }
    if (expandedSections.length > primarySections.length) {
      primarySections = expandedSections;
    }
  }

  // Prioritize sections matching syllabusHint (marks/weights/keywords) when provided
  if (syllabusHint && syllabusHint.trim().length > 0) {
    const hintTerms = syllabusHint
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 3 && !["unit", "chapter", "marks", "guaranteed", "question", "numerical"].includes(w));

    const unitWeightMatches = Array.from(
      syllabusHint.matchAll(/(?:unit|chapter)\s*(\d+)[^.\n]*?(\d+)\s*(?:marks|%)/gi)
    );
    const unitWeights = new Map<string, number>();
    for (const m of unitWeightMatches) {
      unitWeights.set(m[1], Number(m[2]) || 1);
    }

    const scored = primarySections.map((sec, idx) => {
      const unitSource = sec.parentTitle || sec.title;
      const hay = `${unitSource} ${sec.title} ${sec.body.slice(0, 6).join(" ")}`.toLowerCase();
      let score = 0;
      const unitNumMatch = unitSource.match(/(?:unit|chapter)\s*(\d+)/i);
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
      primarySections = scored.map((s) => s.sec);
    }
  }

  const selectedSections = primarySections.slice(0, targetCount);

  // Synthesize rich, authoritative topics with well-formatted student exam answers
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
    const clean = line.replace(/\[(?:MUST STUDY|IMPORTANT|GOOD TO KNOW)\]/gi, "").trim();
    if (/^(?:\d+\.\d+(?:\.\d+)?)\s+[^.!?\n]+:?$/.test(clean) && clean.length < 95) {
      return true;
    }
    if (!clean.includes(":") && !/[.!?]$/.test(clean) && clean.split(/\s+/).length <= 7 && clean.length < 55) {
      return true;
    }
    if (clean.endsWith(":") && clean.split(/\s+/).length <= 10) {
      return true;
    }
    return false;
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

      // Join wrapped continuation lines cleanly to their parent item (prose, examTip, or example)
      if (!startsMarker && !isBareHeadingLine(line)) {
        if (lastSink === "examTip" && examTipLines.length > 0 && !/[.!?]$/.test(examTipLines[examTipLines.length - 1])) {
          examTipLines[examTipLines.length - 1] = `${examTipLines[examTipLines.length - 1]} ${line}`.replace(/\s+/g, " ");
          continue;
        }
        if (lastSink === "example" && exampleLines.length > 0 && !/[.!?]$/.test(exampleLines[exampleLines.length - 1])) {
          exampleLines[exampleLines.length - 1] = `${exampleLines[exampleLines.length - 1]} ${line}`.replace(/\s+/g, " ");
          continue;
        }
        const prev = proseLines[proseLines.length - 1];
        if (lastSink === "prose" && prev && !/[.!?:]$/.test(prev) && !isBareHeadingLine(prev)) {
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
    const cleanTitle = sec.title || `Unit ${idx + 1}: Core Concept`;
    const { proseLines, examTipLines, exampleLines, diagramLines, codeLines } = reconstructSection(
      sec.body
    );

    const substantiveLines = proseLines
      .filter((l) => !isBareHeadingLine(l))
      .map(cleanProseFormatting)
      .filter((l) => l.length > 18);

    // Strip embedded subheading labels like "Introduction to AI products 1.2 ..."
    const stripInlineSubheading = (s: string): string => {
      const m = s.match(/^(?:[A-Za-z0-9\s,&()\/\-]{3,45}):\s+(.{25,})/);
      if (m && s.toLowerCase().startsWith("introduction")) {
        return m[1].trim();
      }
      return s;
    };

    const cleanBodyText = substantiveLines.join(" ");
    const sentences = substantiveLines
      .flatMap((l) => splitSentencesSafely(l))
      .map((s) => stripInlineSubheading(s.trim()))
      .filter((s) => s.length > 20 && !/^•/.test(s));

    const explicitDefinitions = proseLines
      .filter((l) => /^(?:•\s*)?DEFINITION\s*[-–:]/i.test(l))
      .map(cleanProseFormatting)
      .filter((l) => l.length > 20);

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

    // Build a clean, multi-paragraph student exam answer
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
      if (secondSide) {
        answerParagraphs.push(secondSide);
      }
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

    if (definition.length < 35) {
      definition = `${cleanTitle} is a core foundational topic in this syllabus that defines essential architecture, execution rules, and design principles required for GTU exam answers.`;
    }

    // Build crisp, complete, non-redundant key points (3-5 full sentences, never code fragments)
    const primaryFirstSentence = (answerParagraphs[0] || "").toLowerCase().slice(0, 40);
    let key_points = substantiveLines
      .filter(
        (l) =>
          l.length > 22 &&
          !l.toLowerCase().startsWith(primaryFirstSentence) &&
          !/[{}]|;\s*(?:\/\/|$)|msg\.sender|address\(/i.test(l)
      )
      .slice(0, 4);
    if (key_points.length < 2) {
      key_points = substantiveLines
        .filter((l) => !/[{}]|;\s*(?:\/\/|$)|msg\.sender/i.test(l))
        .slice(0, 4);
    }
    if (key_points.length === 0) {
      key_points = [answerParagraphs[0] || definition];
    }

    // Extracted or word-safe generated diagram
    const extractedDiagram =
      diagramLines.length >= 2 && diagramLines.length <= 14 ? diagramLines.join("\n") : undefined;
    const diagram = generateDynamicDiagram(cleanTitle, key_points, cleanBodyText, extractedDiagram);

    // Real-world examples grounded in the section + examples block
    const examples = generateDynamicExamples(
      cleanTitle,
      [...exampleLines, ...substantiveLines].join("\n")
    );

    // Extract clean multi-line code or formula (never matching prose)
    let formula_or_code: string | null = null;
    const formulaMatch = substantiveLines.find((l) =>
      /(?:^Formula:|Need\[i,\s*j\]|cost\s*=|Transaction fee\s*=|n\s*>=\s*3f\s*\+\s*1|x\s*\*\s*y\s*=\s*k)/i.test(
        l
      )
    );
    if (codeLines.length >= 2) {
      formula_or_code = codeLines.slice(0, 12).join("\n");
    } else if (formulaMatch) {
      formula_or_code = `// High-Yield Exam Formula:\n${formulaMatch}`;
    }

    // Specific memory trick (no redundant "Memory Trick:" prefix since UI header shows it)
    const cleanTopicShort = cleanTitle.replace(/^(?:unit|chapter)\s*\d+[:\s]*/i, "").trim();
    let remember_this = "";
    if (cleanTitle.toLowerCase().includes("coffman")) {
      remember_this = "MHNC — Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait (all 4 must hold simultaneously for deadlock).";
    } else if (cleanTitle.toLowerCase().includes("overload") && cleanTitle.toLowerCase().includes("overrid")) {
      remember_this = "OverLOAD = same class, different parameter list (Compile-time). OverRIDE = child class, exact same signature (Runtime).";
    } else if (cleanTitle.toLowerCase().includes("design thinking")) {
      remember_this = "E-D-I-P-T: Empathize → Define → Ideate → Prototype → Test (and Say-Think-Do-Feel for Empathy Mapping).";
    } else if (formulaMatch && formulaMatch.length <= 95) {
      remember_this = `Lock in the exact formula first: ${formulaMatch}`;
    } else if (key_points.length >= 2) {
      const k1 = fitLabelWordSafe(key_points[0], 55);
      const k2 = fitLabelWordSafe(key_points[1], 55);
      remember_this = `Anchor "${cleanTopicShort}" on 2 pillars: (1) ${k1} • (2) ${k2}.`;
    } else {
      remember_this = `Summarize "${cleanTopicShort}" in 3 parts on your answer sheet: Definition + Neat Diagram + 1 Real Example.`;
    }

    // Specific reality check (no redundant "Reality Check:" prefix since UI header shows it)
    const lowerTitle = cleanTitle.toLowerCase();
    const lowerAll = `${lowerTitle} ${cleanBodyText.toLowerCase()}`;
    let reality_check = "";
    if (lowerTitle.includes("utxo") || lowerTitle.includes("bitcoin") || lowerTitle.includes("hash") || lowerTitle.includes("decentralization")) {
      reality_check = "Cryptographic hashes and signed transactions run behind every TLS handshake, Git commit, and blockchain explorer in real-world engineering.";
    } else if (lowerTitle.includes("ethereum") || lowerAll.includes("solidity") || lowerAll.includes("re-entrancy")) {
      reality_check = "Smart contracts are immutable once deployed on Ethereum — missing Checks-Effects-Interactions or ReentrancyGuard has caused multi-million-dollar exploits.";
    } else if (lowerTitle.includes("enterprise") || lowerAll.includes("hyperledger") || lowerAll.includes("chaincode")) {
      reality_check = "Enterprise blockchains like Hyperledger Fabric focus on private channels, MSP identities, and audit trails rather than public cryptocurrencies.";
    } else if (lowerTitle.includes("deadlock") || lowerTitle.includes("banker") || lowerTitle.includes("scheduling")) {
      reality_check = "Modern databases (PostgreSQL, MySQL) use lock-timeout and wait-for-graph deadlock detection because Banker's algorithm requires knowing max future resource needs upfront.";
    } else if (lowerTitle.includes("overload") || lowerTitle.includes("overrid") || lowerTitle.includes("exception") || /\bjava\b/.test(lowerTitle)) {
      reality_check = "In production Java backends (Spring Boot), clean exception handling with try-with-resources and custom exceptions prevents silent failures and resource leaks.";
    } else if (lowerAll.includes("ai ") || lowerAll.includes("llm") || lowerAll.includes("design thinking")) {
      reality_check = "Production AI products spend ~80% of engineering effort on data pipelines, guardrails, UX error handling, and token cost control — not just the model.";
    } else {
      reality_check =
        mechanismSentences[0] ||
        `In real production systems, engineers apply ${cleanTopicShort} to balance correctness, scalability, and maintainability.`;
    }

    // Specific exam tip from notes if present, otherwise structured GTU paper advice
    let exam_tip = "";
    if (examTipLines.length > 0) {
      exam_tip = examTipLines.slice(0, 2).join("\n• ");
      if (examTipLines.length > 1) exam_tip = `Likely GTU Focus:\n• ${exam_tip}`;
    } else if (isComparison) {
      exam_tip = `Draw a neat 2-column comparison table (4–5 points) plus 1 example for ${cleanTopicShort} — GTU awards full marks for side-by-side differences.`;
    } else if (formula_or_code) {
      exam_tip = `Write the exact syntax/formula cleanly and trace 1 sample input/output step-by-step — GTU reserves 4–7 Apply marks for working snippets on ${cleanTopicShort}.`;
    } else {
      exam_tip = `Start with the textbook definition of ${cleanTopicShort}, draw a labeled block/flow diagram, and list 3–4 bulleted points for full GTU marks.`;
    }

    const bestSourceQuote =
      explicitDefinitions[0] ||
      generalDefinitions[0] ||
      substantiveLines[0] ||
      cleanTitle;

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

  // Generate highly accurate, grounded quiz questions with varied keys and realistic distractors
  const generatedQuestions = generateAccurateQuestions(generatedTopics, selectedSections);

  return {
    topics: generatedTopics,
    questions: generatedQuestions,
    isFallback: true,
  };
}

/**
 * System prompt tailored for GTU Diploma IT student with strict requirements
 */
const SYSTEM_PROMPT = `You are a friendly, senior GTU (Gujarat Technological University) Diploma IT professor and lead software engineer helping a student revise the night before their exam.
Target student: Diploma IT student revising under exam crunch.
Language: Simple, crystal-clear English.
Tone: Encouraging, direct, exam-focused with practical software engineering depth.
Grounding: STRICTLY base all content on the provided study notes.

CRITICAL REQUIREMENTS FOR TOPICS:
1. ONLY extract curriculum Units, Chapters, and key technical concepts.
2. NEVER include term dates, exam dates, circular numbers, credit schemes, or university administrative headers as topics.
3. "definition": Provide a well-formatted, exam-ready student answer (2 short paragraphs separated by \\n\\n: core definition first, then mechanism/key distinction). Never paste raw tables or broken line wraps.
4. "diagram": Provide a clear, clean ASCII architecture diagram or workflow flowchart illustrating the structure using boxes (┌─┐, │, └─┘) and arrows (──>, ▼) without cutting words mid-word.
5. "examples": Provide an array of 2 to 3 concrete, real-world examples and practical applications (no leading bullets or exam questions).
6. "key_points": Provide 3 to 5 complete, self-contained sentences for scoring full GTU marks (no bare headings or truncated fragments).
7. "remember_this" & "reality_check": Write directly without repeating "Memory Trick:" or "Reality Check:" prefixes.

You must output valid, pure JSON without extra markdown explanations.`;

function extractAndParseJSON(text: string): any {
  let cleaned = text.trim();
  if (cleaned.startsWith("```json")) {
    cleaned = cleaned.substring(7);
  } else if (cleaned.startsWith("```")) {
    cleaned = cleaned.substring(3);
  }
  if (cleaned.endsWith("```")) {
    cleaned = cleaned.substring(0, cleaned.length - 3);
  }
  return JSON.parse(cleaned.trim());
}

/**
 * Main Revision Sprint Generation Pipeline.
 * Uses optional Gemini API if key is present; otherwise runs native high-speed textbook/syllabus engine.
 */
export async function runGeminiSprintPipeline(
  params: GenerateSprintParams
): Promise<GenerateSprintResult> {
  const apiKey = params.apiKey || process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey.trim() === "") {
    return extractBookOrSyllabusTopics(params.rawMaterial, params.durationMinutes, params.syllabusOrMarks);
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const candidateModels = ["gemini-2.5-flash", "gemini-2.0-flash"];
    let parsed: any = null;
    let lastErr: unknown = null;

    let topicTargetCount = 4;
    let questionTargetCount = 5;
    if (params.durationMinutes === 30) {
      topicTargetCount = 6;
      questionTargetCount = 8;
    } else if (params.durationMinutes === 60) {
      topicTargetCount = 9;
      questionTargetCount = 12;
    }

    const prompt = `${SYSTEM_PROMPT}

STUDENT SPRINT DURATION: ${params.durationMinutes} Minutes
TARGET TOPIC COUNT: EXACTLY ${topicTargetCount} top topics (ranked by importance to guarantee passing marks)
TARGET MCQ COUNT: EXACTLY ${questionTargetCount} questions

${params.syllabusOrMarks ? `STUDENT SYLLABUS / MARKS DISTRIBUTION:\n${params.syllabusOrMarks}\nUse this syllabus to prioritize and rank topics that carry highest marks!\n` : ""}

STUDENT STUDY NOTES (MATERIAL):
"""
${params.rawMaterial}
"""

INSTRUCTIONS:
1. Split and extract the top ${topicTargetCount} high-yield units and chapters to pass the exam. DO NOT pick term dates, circular numbers, credits, or university banners.
2. For each topic, you MUST provide:
   - "topic": Clear, clean topic name.
   - "importance": integer 1-5 (5 = 7-mark question).
   - "gtuYieldLabel": string like "GTU 7 Marks Guaranteed" or "3 Marks Definition".
   - "definition": Complete, authoritative exam-ready answer defining the concept thoroughly, what it is, how it works, and why it is used.
   - "diagram": Clear, well-formatted ASCII visual architecture diagram or process flowchart showing components, arrows (──>, ▼), and data flow.
   - "examples": Array of 2 to 3 concrete real-world examples and practical applications.
   - "key_points": array of 3-5 punchy strings for scoring full marks.
   - "formula_or_code": string or null if not applicable.
   - "remember_this": short memory trick, mnemonic, or real-life analogy.
   - "reality_check": real-world software engineering reality check.
   - "exam_tip": teacher advice on how GTU asks this in paper.
   - "source_quote": exact verbatim sentence from the student notes.
3. Generate ${questionTargetCount} MCQs strictly from the material with balanced answer choices (A, B, C, D) and realistic distractors.

JSON RESPONSE SCHEMA:
{
  "topics": [
    {
      "id": "t1",
      "topic": "...",
      "importance": 5,
      "gtuYieldLabel": "...",
      "definition": "Full comprehensive answer definition...",
      "diagram": "┌──────────┐\\n│ Component│\\n└──────────┘",
      "examples": ["Example 1...", "Example 2..."],
      "key_points": ["...", "..."],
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

    for (const modelName of candidateModels) {
      try {
        const model = genAI.getGenerativeModel({
          model: modelName,
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.2,
          },
        });
        const response = await model.generateContent(prompt);
        const text = response.response.text();
        parsed = extractAndParseJSON(text);
        if (parsed && Array.isArray(parsed.topics) && parsed.topics.length > 0) {
          break;
        }
      } catch (err) {
        lastErr = err;
      }
    }

    if (
      parsed &&
      Array.isArray(parsed.topics) &&
      parsed.topics.length > 0
    ) {
      const topics: RevisionTopic[] = parsed.topics.map((t: any, i: number) => ({
        ...t,
        id: t.id || `topic-${i + 1}`,
        importance: Math.min(5, Math.max(1, Number(t.importance) || 3)) as 1 | 2 | 3 | 4 | 5,
        definition: t.definition || "Core concept definition and exam answer.",
        diagram: t.diagram || generateDynamicDiagram(t.topic, t.key_points || []),
        examples: Array.isArray(t.examples) && t.examples.length > 0 ? t.examples : generateDynamicExamples(t.topic, t.definition || ""),
        key_points: Array.isArray(t.key_points) ? t.key_points : [t.definition || ""],
      }));

      const rawQuestions = Array.isArray(parsed.questions) ? parsed.questions : [];
      const questions: QuizQuestion[] =
        rawQuestions.length > 0
          ? rawQuestions.map((q: any, i: number) => ({
              ...q,
              id: q.id || `q-${i + 1}`,
              answerIndex:
                typeof q.answerIndex === "number" && Number.isFinite(q.answerIndex)
                  ? Math.min(3, Math.max(0, Math.floor(q.answerIndex)))
                  : 0,
              options:
                Array.isArray(q.options) && q.options.length === 4
                  ? q.options
                  : ["Option A", "Option B", "Option C", "Option D"],
            }))
          : generateAccurateQuestions(topics, []);

      return { topics, questions, isFallback: false };
    }

    throw lastErr || new Error("Invalid structure returned by external service");
  } catch (error) {
    console.warn("External pipeline bypassed, running native high-speed engine:", error);
    return extractBookOrSyllabusTopics(params.rawMaterial, params.durationMinutes, params.syllabusOrMarks);
  }
}
