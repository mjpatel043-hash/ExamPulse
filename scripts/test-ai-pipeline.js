const assert = require("node:assert/strict");
const fs = require("node:fs");
const Module = require("node:module");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const rootDir = path.join(__dirname, "..");
const compiledDir = process.env.EXAMPULSE_COMPILED_DIR || path.join(os.tmpdir(), "exampulse-test-build");

const repoNodeModules = path.join(rootDir, "node_modules");
if (!process.env.NODE_PATH || !process.env.NODE_PATH.includes(repoNodeModules)) {
  process.env.NODE_PATH = process.env.NODE_PATH
    ? `${repoNodeModules}${path.delimiter}${process.env.NODE_PATH}`
    : repoNodeModules;
  Module._initPaths();
}

function resolveCompiledModule(name) {
  const nested = path.join(compiledDir, "lib", `${name}.js`);
  if (fs.existsSync(nested)) return nested;
  const flat = path.join(compiledDir, `${name}.js`);
  if (fs.existsSync(flat)) return flat;
  return null;
}

if (!resolveCompiledModule("ai-pipeline")) {
  const tscJs = path.join(rootDir, "node_modules", "typescript", "bin", "tsc");
  execFileSync(
    process.execPath,
    [
      tscJs,
      "--module",
      "commonjs",
      "--moduleResolution",
      "node",
      "--target",
      "es2020",
      "--esModuleInterop",
      "--outDir",
      compiledDir,
      path.join(rootDir, "lib", "ai-pipeline.ts"),
      path.join(rootDir, "lib", "gtu-samples.ts"),
      path.join(rootDir, "lib", "types.ts"),
    ],
    { cwd: rootDir, stdio: "inherit" }
  );
}

const pipeline = require(resolveCompiledModule("ai-pipeline"));
const { GTU_SAMPLE_NOTES } = require(resolveCompiledModule("gtu-samples"));

const {
  isBoilerplateOrMetadata,
  cleanTopicTitle,
  generateDynamicDiagram,
  generateDynamicExamples,
  extractBookOrSyllabusTopics,
  extractAndParseJSON,
  runGeminiSprintPipeline,
  GeminiPipelineError,
} = pipeline;

const tests = [];
function test(name, fn) {
  tests.push({ name, fn });
}

test("1. Boilerplate filtering rejects admin headers and accepts technical units", () => {
  const rejectLines = [
    "GUJARAT TECHNOLOGICAL UNIVERSITY, AHMEDABAD",
    "TERM: JULY-DECEMBER 2026",
    "EXAM DATE: 12-12-2026",
    "Weightage: 20% | Hours: 10 | Priority: Very High",
    "TEACHING AND EXAMINATION SCHEME",
    "ALL RIGHTS RESERVED",
  ];
  for (const line of rejectLines) {
    assert.equal(isBoilerplateOrMetadata(line), true, `Expected boilerplate: ${line}`);
  }

  const acceptLines = [
    "UNIT 1: FOUNDATIONS OF DECENTRALIZATION",
    "1.1 Virtual DOM and Reconciliation",
    "Q1. What is Normalization in DBMS?",
    "Coffman Conditions for Deadlock",
  ];
  for (const line of acceptLines) {
    assert.equal(isBoilerplateOrMetadata(line), false, `Expected valid line: ${line}`);
  }
});

test("2. Title cleaning handles multi-chapter headers, annotations, and Q&A questions", () => {
  assert.equal(
    cleanTopicTitle("CHAPTER 5 & 6: Data Privacy Concepts & Data Breaches."),
    "Chapters 5 & 6: Data Privacy Concepts & Data Breaches"
  );
  assert.equal(
    cleanTopicTitle("Unit 1: React Fundamentals (10 Hours, 20% Weightage)"),
    "Unit 1: React Fundamentals"
  );
  assert.equal(
    cleanTopicTitle("Q1. What is Normalization in DBMS?"),
    "Normalization in DBMS"
  );
  assert.equal(
    cleanTopicTitle("1.2 Difference between AI tool and AI product: An AI tool performs an isolated task."),
    "Difference between AI tool and AI product"
  );
});

test("3. Official GTU syllabus-only input preserves subtopics without generic filler", () => {
  const syllabus = `
GUJARAT TECHNOLOGICAL UNIVERSITY
Diploma Engineering - IT (Sem 5)
Subject: Web Development using React
Unit 1: React Fundamentals (10 Hours, 20% Weightage)
1.1 Virtual DOM and Reconciliation
1.2 JSX Syntax and Babel Transpilation
1.3 Functional vs Class Components
1.4 Props and State Management

Unit 2: Hooks and Lifecycle (12 Hours, 30% Weightage)
2.1 useState and useEffect Hook
2.2 useContext for Prop Drilling Avoidance
2.3 Custom Hooks and Rules of Hooks
`;
  const res = extractBookOrSyllabusTopics(syllabus, 15);
  assert.equal(res.topics.length, 2);
  assert.equal(res.topics[0].topic, "Unit 1: React Fundamentals");
  assert.ok(!res.topics[0].definition.includes("core foundational topic in this syllabus that defines essential architecture"));
  assert.ok(res.topics[0].definition.includes("Virtual DOM and Reconciliation"));
  assert.ok(res.topics[0].key_points.some((k) => k.includes("Virtual DOM")));
  assert.ok(res.topics[0].key_points.some((k) => k.includes("Props and State Management")));
  assert.ok(res.questions.length >= 2);
  for (const q of res.questions) {
    assert.equal(new Set(q.options).size, 4);
    assert.ok(q.answerIndex >= 0 && q.answerIndex <= 3);
  }
});

test("4. Past-paper Q&A notes extract concept titles and Ans text instead of Q1/Q2", () => {
  const qaNotes = `
Q1. What is Normalization in DBMS?
Ans: Normalization is the process of organizing data in a database to reduce redundancy and improve data integrity.
1NF removes repeating groups and ensures atomic values.
2NF removes partial dependency on composite primary keys.
3NF removes transitive dependency between non-key attributes.

Q2. What is ACID property in Transactions?
Ans: Atomicity ensures all or nothing execution. Consistency ensures valid database state transitions. Isolation prevents concurrent transaction interference. Durability ensures committed data survives crashes.
`;
  const res = extractBookOrSyllabusTopics(qaNotes, 15);
  assert.equal(res.topics.length, 2);
  assert.equal(res.topics[0].topic, "Normalization in DBMS");
  assert.match(res.topics[1].topic, /ACID/i);
  assert.ok(!res.topics[0].definition.startsWith("What is Normalization"));
  assert.ok(res.topics[0].definition.includes("reducing") || res.topics[0].definition.includes("reduce redundancy"));
  assert.ok(res.topics[1].remember_this.includes("A-C-I-D"));
  for (const q of res.questions) {
    assert.ok(!q.options.some((o) => /^What is /i.test(o)), `Unexpected question option: ${q.options.join(" | ")}`);
  }
});

test("5. Built-in GTU samples (AI 60m, Blockchain 30m/60m, OS, Java) have clean titles, definitions, and MCQs", () => {
  const ai60 = extractBookOrSyllabusTopics(GTU_SAMPLE_NOTES[0].notesContent, 60, GTU_SAMPLE_NOTES[0].syllabusHint);
  assert.ok(ai60.topics.length >= 6);
  for (const t of ai60.topics) {
    assert.ok(!t.topic.includes(": & 6:"), `Bad multi-chapter title: ${t.topic}`);
    assert.ok(!t.definition.startsWith("Empathize, Define"), `Broken paren strip on ${t.topic}: ${t.definition}`);
    assert.ok(!t.definition.includes("core foundational topic in this syllabus"), `Generic filler on ${t.topic}`);
    assert.ok(!t.examples.some((e) => e.includes("Applying ") && e.includes("directly in real software workflows")), `Generic software example on ${t.topic}`);
  }

  const bc30 = extractBookOrSyllabusTopics(GTU_SAMPLE_NOTES[2].notesContent, 30, GTU_SAMPLE_NOTES[2].syllabusHint);
  assert.equal(bc30.topics.length, 6);
  for (const t of bc30.topics) {
    assert.ok(!t.definition.endsWith("e.g."), `Definition clipped at e.g. on ${t.topic}`);
    assert.ok(!t.definition.includes("core foundational topic in this syllabus"), `Empty parent shell filler on ${t.topic}`);
  }

  for (const sample of GTU_SAMPLE_NOTES) {
    for (const dur of [15, 30, 60]) {
      const r = extractBookOrSyllabusTopics(sample.notesContent, dur, sample.syllabusHint);
      assert.ok(r.topics.length >= 2);
      assert.ok(r.questions.length >= 4);
      const ansIndices = new Set(r.questions.map((q) => q.answerIndex));
      assert.ok(ansIndices.size >= 3, `Expected varied answer indices on ${sample.id} ${dur}m`);
      for (const q of r.questions) {
        assert.equal(q.options.length, 4);
        assert.equal(new Set(q.options).size, 4, `Duplicate options in ${q.question}`);
        assert.ok(r.topics.some((t) => t.topic === q.topic), `Unaligned question topic: ${q.topic}`);
      }
    }
  }
});

test("6. Short cram notes and dense multi-concept paragraphs split cleanly without generic filler", () => {
  const wallOfText =
    "SQL injection is a web security vulnerability that allows an attacker to interfere with the queries an application makes to its database. Cross-site scripting (XSS) allows attackers to inject malicious scripts into trusted websites viewed by other users. CSRF tricks a logged-in user's browser into sending an unauthorized request to a trusted web application. Parameterized queries prevent SQL injection by separating SQL code from user-supplied data.";
  const resWall = extractBookOrSyllabusTopics(wallOfText, 15);
  assert.ok(resWall.topics.length >= 3, `Expected >= 3 split concepts, got ${resWall.topics.length}`);
  assert.ok(resWall.topics.some((t) => /SQL Injection/i.test(t.topic)));
  assert.ok(resWall.topics.some((t) => /Cross-site Scripting|XSS/i.test(t.topic)));
  assert.ok(resWall.topics.some((t) => /CSRF/i.test(t.topic)));

  const tinyNotes = "Deadlock means processes wait forever. Four conditions must hold: mutual exclusion, hold and wait.";
  const resTiny = extractBookOrSyllabusTopics(tinyNotes, 15);
  assert.equal(resTiny.topics.length, 1);
  assert.ok(!resTiny.topics[0].topic.includes("Essential Exam Fundamentals"));
  assert.ok(resTiny.questions.length >= 1);
  for (const q of resTiny.questions) {
    assert.ok(!q.options.some((o) => o.includes("standalone manual workflows")));
  }
});

test("7. Non-CS Physics notes extract equations, avoid software boilerplate, and render formula diagrams", () => {
  const physicsNotes = `
1. Newton's Laws of Motion
First Law (Law of Inertia): An object remains at rest or in uniform motion unless acted upon by an external net force.
Second Law: Force equals mass times acceleration (F = m * a).
Third Law: For every action, there is an equal and opposite reaction.

2. Laws of Thermodynamics
Zeroth Law defines thermal equilibrium and temperature.
First Law states energy cannot be created or destroyed, only transformed (dU = dQ - dW).
`;
  const res = extractBookOrSyllabusTopics(physicsNotes, 15);
  assert.equal(res.topics.length, 2);
  assert.ok(res.topics[0].formula_or_code && res.topics[0].formula_or_code.includes("F = m * a"));
  assert.ok(res.topics[1].formula_or_code && res.topics[1].formula_or_code.includes("dU = dQ - dW"));
  for (const t of res.topics) {
    assert.ok(!t.examples.some((e) => e.toLowerCase().includes("software workflows")));
    assert.ok(!t.reality_check.toLowerCase().includes("scalability, and maintainability"));
    assert.ok(t.diagram.includes("FORMULA:"));
  }
});

test("8. Comparison diagram uses real side traits instead of generic placeholders", () => {
  const diag = generateDynamicDiagram(
    "Method Overloading vs Method Overriding",
    [
      "Overloading: Same class, same name, different parameters, compile-time polymorphism.",
      "Overriding: Subclass and superclass, exact same signature, runtime polymorphism.",
    ]
  );
  assert.ok(diag.includes("METHOD OVERLOADING"));
  assert.ok(diag.includes("METHOD OVERRIDING"));
  assert.ok(!diag.includes("Key rules & behavior"));
  assert.ok(!diag.includes("Distinct rules & constraints"));
});

test("9. extractAndParseJSON handles prose wrappers, markdown fences, and trailing commas", () => {
  const messy = `Sure! Here is your revision JSON:\n\`\`\`json\n{\n  "topics": [{"topic": "Deadlock", "definition": "Waiting forever.",}],\n  "questions": [],\n}\n\`\`\`\nGood luck!`;
  const parsed = extractAndParseJSON(messy);
  assert.equal(parsed.topics[0].topic, "Deadlock");
});

test("10. Gemini pipeline repairs malformed questions, falls back across models, and surfaces auth errors", async () => {
  const sampleText =
    "Deadlock is a situation where two or more processes wait forever for resources held by each other. Mutual exclusion, hold and wait, no preemption, and circular wait must all hold.";

  // Case A: Model 1 returns malformed text, Model 2 returns valid topics with 1 broken question + 1 unaligned topic
  let calls = [];
  const resRecovered = await runGeminiSprintPipeline({
    rawMaterial: sampleText,
    durationMinutes: 15,
    apiKey: "fake-valid-key",
    modelFactory: (_key, modelName) => ({
      generateContent: async () => {
        calls.push(modelName);
        if (modelName === "gemini-2.5-flash") {
          return { response: { text: () => "NOT JSON AT ALL" } };
        }
        return {
          response: {
            text: () =>
              JSON.stringify({
                topics: [
                  {
                    topic: "Deadlock in Operating Systems",
                    importance: 5,
                    definition: "Deadlock occurs when processes block indefinitely waiting for resources held by one another.",
                    key_points: [
                      "Mutual exclusion keeps at least one resource non-shareable.",
                      "Hold and wait keeps resources while requesting more.",
                      "Circular wait forms a closed dependency cycle.",
                    ],
                  },
                ],
                questions: [
                  {
                    topic: "Deadlock", // slight mismatch to be aligned
                    question: "Which condition forms a closed loop of waiting processes?",
                    options: ["Circular wait", "Caching", "Paging", "Spooling"],
                    answerIndex: 0,
                    explanation: "Circular wait creates a closed chain of waiting processes.",
                    source_quote: "Circular wait must all hold.",
                  },
                  {
                    // malformed 2-option question should be dropped rather than emitting "Option A" placeholders
                    topic: "Deadlock",
                    question: "Broken question?",
                    options: ["Only 1", "Only 2"],
                    answerIndex: 0,
                  },
                ],
              }),
          },
        };
      },
    }),
  });

  assert.deepEqual(calls, ["gemini-2.5-flash", "gemini-2.0-flash"]);
  assert.equal(resRecovered.isFallback, false);
  assert.equal(resRecovered.engine, "gemini");
  assert.equal(resRecovered.modelUsed, "gemini-2.0-flash");
  assert.equal(resRecovered.questions.length, 1);
  assert.equal(resRecovered.questions[0].topic, "Deadlock in Operating Systems");
  assert.ok(!resRecovered.questions[0].options.includes("Option A"));

  // Case B: Invalid custom key with strictCustomKey: true throws GeminiPipelineError (401) immediately
  let authCalls = 0;
  await assert.rejects(
    () =>
      runGeminiSprintPipeline({
        rawMaterial: sampleText,
        durationMinutes: 15,
        apiKey: "bad-key",
        strictCustomKey: true,
        modelFactory: () => ({
          generateContent: async () => {
            authCalls++;
            throw new Error("[400 Bad Request] API_KEY_INVALID: API key not valid.");
          },
        }),
      }),
    (err) => err instanceof GeminiPipelineError && err.code === "INVALID_API_KEY" && err.statusCode === 401
  );
  assert.equal(authCalls, 1, "Should stop immediately on invalid API key without retrying other models");

  // Case C: Non-strict timeout falls back reliably and populates fallbackReason + warnings
  const resTimeoutFallback = await runGeminiSprintPipeline({
    rawMaterial: sampleText,
    durationMinutes: 15,
    apiKey: "env-key",
    strictCustomKey: false,
    timeoutMs: 30,
    modelFactory: () => ({
      generateContent: () => new Promise((resolve) => setTimeout(() => resolve({ response: { text: () => "{}" } }), 200)),
    }),
  });
  assert.equal(resTimeoutFallback.isFallback, true);
  assert.equal(resTimeoutFallback.engine, "fallback");
  assert.match(resTimeoutFallback.fallbackReason || "", /^TIMEOUT:/);
  assert.ok(Array.isArray(resTimeoutFallback.warnings) && resTimeoutFallback.warnings.length > 0);
  assert.ok(resTimeoutFallback.topics.length >= 1);
  assert.ok(resTimeoutFallback.questions.length >= 1);
});

async function run() {
  let passed = 0;
  for (const t of tests) {
    try {
      await t.fn();
      console.log(`PASS: ${t.name}`);
      passed++;
    } catch (err) {
      console.error(`FAIL: ${t.name}`);
      console.error(err);
      process.exitCode = 1;
    }
  }
  console.log(`\n${passed}/${tests.length} regression tests passed.`);
}

run();

