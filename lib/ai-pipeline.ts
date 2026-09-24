import { GoogleGenerativeAI } from "@google/generative-ai";
import { RevisionTopic, QuizQuestion, SprintDuration } from "./types";
import { GTU_SAMPLE_NOTES } from "./gtu-samples";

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

// System prompt tailored for GTU Diploma IT student
const SYSTEM_PROMPT = `You are a friendly, senior GTU (Gujarat Technological University) Diploma IT professor and lead software engineer helping a student revise the night before their exam.
Target student: Diploma IT student revising under exam crunch.
Language: Simple, crystal-clear English.
Tone: Encouraging, direct, exam-focused with practical software engineering depth.
Grounding: STRICTLY base all content ONLY on the provided study notes. NEVER invent external facts, modules, or theorems not in the text.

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
 * Intelligent domain fallback generator when API key is missing or offline
 */
function generateFallbackSession(
  material: string,
  durationMinutes: SprintDuration,
  syllabus?: string
): GenerateSprintResult {
  const lower = material.toLowerCase();

  // 1. AI PRODUCT DESIGN SYLLABUS (SEM 5 IT - DI05016021 - GP GANDHINAGAR)
  if (
    lower.includes("ai product") ||
    lower.includes("di05016021") ||
    lower.includes("generative ai") ||
    lower.includes("empathy mapping") ||
    lower.includes("gandhinagar")
  ) {
    const aiTopics: RevisionTopic[] = [
      {
        id: "topic-ai-1",
        topic: "AI Tool vs AI Product & 4 Core Components",
        importance: 5,
        gtuYieldLabel: "GTU 7 Marks Guaranteed",
        definition:
          "An AI tool performs a single isolated task, whereas an AI product delivers an end-to-end solution with continuous learning and user workflow integration.",
        key_points: [
          "Data: Training datasets, runtime user inputs, and feature representations.",
          "Model: The underlying algorithm (e.g. Transformer, LLM, Classifier) predicting outputs.",
          "Interface: The UI/UX where the human interacts, prompts, and receives AI feedback.",
          "Feedback loop: User corrections and actions used to fine-tune and continuously improve the model.",
        ],
        formula_or_code: "// AI Product Architecture:\nAI_Product = Data + Model + Interface + FeedbackLoop;\nif (userCorrection) {\n    FeedbackLoop.record(userCorrection); // Continuous learning\n}",
        remember_this:
          "Grammarly Extension vs Complete AI Writing Suite: A tool checks spelling in 1 textbox; a product manages full research, drafting, citation, and continuous voice learning.",
        reality_check:
          "Reality Check: 90% of AI startups fail because they build a 'wrapper tool' instead of an 'AI product'. If a user's workflow doesn't live inside your product with a feedback loop, OpenAI will wipe out your tool with a single API update.",
        exam_tip:
          "GTU asks: 'Differentiate between AI Tool and AI Product with examples, and draw 4 core components of an AI system' (7 Marks).",
        source_quote:
          "Difference between AI tool and AI product: An AI tool performs an isolated task, whereas an AI product delivers an end-to-end solution with continuous learning and user workflow integration. 4 Core Components: Data, Model, Interface, Feedback loop.",
      },
      {
        id: "topic-ai-2",
        topic: "Generative AI vs Analytical AI & LLM Overview",
        importance: 5,
        gtuYieldLabel: "GTU 7 Marks Distinction Table",
        definition:
          "Analytical AI analyzes existing data to classify or predict (e.g. spam detection), while Generative AI creates novel, original content (text, code, images, audio).",
        key_points: [
          "Generative AI: Based on deep Transformer models that learn statistical probability of the next token.",
          "Analytical AI: Supervised learning models (e.g., Random Forests, CNNs) outputting categories, probabilities, or numerical regressions.",
          "Large Language Models (LLMs): High-parameter Transformer networks trained on billions of text tokens to understand semantic context.",
          "Multi-Agent AI: Orchestrating multiple specialized AI agents with distinct roles to solve complex goals.",
        ],
        formula_or_code: "// Token Cost Formula:\nTotal_Cost = (Input_Tokens * Input_Price) + (Output_Tokens * Output_Price);",
        remember_this:
          "Bank CCTV vs Movie Director: Analytical AI is like a security guard watching CCTV to spot an intruder; Generative AI is like a creative director writing and rendering a new film from a text prompt.",
        reality_check:
          "Reality Check: In production software, Analytical AI is cheap, deterministic, and 99.9% reliable. Generative AI is expensive, non-deterministic (temperature > 0), and can hallucinate fake facts unless grounded by RAG or system prompts.",
        exam_tip:
          "GTU frequently asks for a 4-point comparison table between Generative AI and Analytical AI with real-life use cases.",
        source_quote:
          "Generative AI vs Analytical AI: Analytical AI analyzes patterns in existing data to classify or predict. Generative AI produces net-new novel content.",
      },
      {
        id: "topic-ai-3",
        topic: "Design Thinking & Empathy Mapping for AI",
        importance: 4,
        gtuYieldLabel: "GTU 4/7 Marks Theory",
        definition:
          "Human-centred framework using 5 iterative stages (Empathize, Define, Ideate, Prototype, Test) to solve complex user problems with AI.",
        key_points: [
          "Empathy Mapping: 4 quadrants recording what the target user Says, Thinks, Does, and Feels.",
          "User Persona: Semi-fictional archetype summarizing goals, pain points, and tech comfort.",
          "Point of View (POV) Formula: [User] needs [Need] because [Surprising Insight].",
          "Explainable AI (XAI): AI must explain 'why' it recommended an answer so human users can trust and verify it.",
        ],
        formula_or_code: "POV = [Target User] + ' needs ' + [Core Need] + ' because ' + [Key User Insight];",
        remember_this:
          "Doctor Analogy: A doctor who explains why they chose a medicine (Explainable AI) builds far more patient trust than a doctor who gives a mystery pill with zero explanation.",
        reality_check:
          "Reality Check: Apple and Google reject medical and loan AI applications that lack Explainable AI. If a loan AI rejects an applicant without stating reasons, the company faces severe regulatory fines under algorithmic transparency laws.",
        exam_tip:
          "Be prepared to sketch an Empathy Map diagram with 4 quadrants: Says, Thinks, Does, Feels.",
        source_quote:
          "Empathy Mapping: Visualizing what users Say, Think, Do, and Feel to uncover unmet emotional and functional needs. Explainable AI: Providing human-understandable rationale for why an AI decision was reached.",
      },
      {
        id: "topic-ai-4",
        topic: "MVP, AI Monetization & API Security",
        importance: 4,
        gtuYieldLabel: "GTU 4 Marks Short Question",
        definition:
          "Minimum Viable Product (MVP) is the simplest version of an AI product built to test core user hypotheses with the least development time.",
        key_points: [
          "Monetization Models: Subscription (monthly SaaS fee), Usage-based (pay per 1k tokens), and Freemium tiers.",
          "API Key Security: Never hardcode API keys in front-end client files; always store in server .env variables.",
          "Cost Awareness: Token consumption must be capped to prevent runaway server bills.",
          "Risks: Deepfakes, hallucinated answers, bot networks, and algorithmic bias.",
        ],
        formula_or_code: "// Secure API Call (Server-side Only):\nconst apiKey = process.env.AI_SECRET_KEY;\nconst response = await fetch('https://api.openai.com/v1/chat', {\n    headers: { 'Authorization': `Bearer ${apiKey}` }\n});",
        remember_this:
          "ATM PIN Analogy: Exposing an API key on the browser is like sticking your ATM card and PIN on the front of a billboard.",
        reality_check:
          "Reality Check: In 2023, developers who leaked OpenAI keys on public GitHub repos woke up to $10,000+ API bills within 30 minutes because automated scraping bots stole their tokens to run crypto bots.",
        exam_tip:
          "GTU asks: 'Explain API security practices and token calculation for commercial AI applications.'",
        source_quote:
          "API Key Security: Never expose keys in client-side code; always use server environment variables (.env) and backend proxies.",
      },
      {
        id: "topic-ai-5",
        topic: "AI in Social Media, Chatbots & Deepfake Risks",
        importance: 4,
        gtuYieldLabel: "GTU 4/7 Marks Current Trends",
        definition:
          "Deploying conversational AI chatbots and recommendation algorithms while managing critical security risks including deepfakes and algorithmic manipulation.",
        key_points: [
          "Recommendation Systems: Collaborative filtering (users like you) and content-based filtering (topics you read).",
          "Customer Service Chatbots: Intent recognition and Retrieval-Augmented Generation (RAG).",
          "Deepfake Threats: Synthetic media impersonating executives or public figures for fraud.",
          "Data Privacy (5.1) & Breaches (6.1): Complying with data residency and user consent laws.",
        ],
        formula_or_code: "// Guardrail Check:\nif (inputContainsPII(prompt) || isDeepfakeRisk(media)) {\n    blockRequest('Security & Data Privacy Violation');\n}",
        remember_this:
          "Bank Robbery vs Deepfake Audio: Scammers use 3-second audio clips to clone a CEO's voice and authorize fake wire transfers. AI products must build liveness checks!",
        reality_check:
          "Reality Check: Air Canada was forced by a court to honor a discount that its chatbot hallucinated to a customer. Chatbots in production must have strict retrieval boundaries, not unbounded generation.",
        exam_tip:
          "GTU asks: 'Explain risks of AI in digital experience including deepfakes, fake news and data privacy.'",
        source_quote:
          "Risks: Deep fake content, Fake news generation, Bot networks, Algorithm manipulation. Chapter 5: Data Privacy Concepts, Chapter 6: Data breaches.",
      },
    ];

    const aiQuestions: QuizQuestion[] = [
      {
        id: "q-ai-1",
        topic: "AI Tool vs AI Product & 4 Core Components",
        difficulty: "Easy",
        question: "What is the primary difference between an AI tool and an AI product?",
        options: [
          "An AI tool performs an isolated task, while an AI product delivers an end-to-end solution with continuous learning",
          "An AI tool has no code, while an AI product requires a supercomputer",
          "An AI product cannot use machine learning models",
          "An AI tool is only used on mobile phones",
        ],
        answerIndex: 0,
        explanation:
          "According to your syllabus notes: 'An AI tool performs an isolated task, whereas an AI product delivers an end-to-end solution with continuous learning and user workflow integration.'",
        source_quote:
          "Difference between AI tool and AI product: An AI tool performs an isolated task, whereas an AI product delivers an end-to-end solution with continuous learning and user workflow integration.",
      },
      {
        id: "q-ai-2",
        topic: "Generative AI vs Analytical AI & LLM Overview",
        difficulty: "Medium",
        question: "Which of the following is the key characteristic of Generative AI compared to Analytical AI?",
        options: [
          "Generative AI only produces True/False classifications",
          "Generative AI creates novel, original content rather than just classifying existing data",
          "Generative AI does not use deep learning neural networks",
          "Generative AI is limited strictly to numerical calculations",
        ],
        answerIndex: 1,
        explanation:
          "Generative AI produces net-new content (text, image, audio, code) by understanding underlying data distributions, while Analytical AI classifies or predicts patterns.",
        source_quote:
          "Overview of Generative AI: AI that creates new content (text, code, image, audio) rather than just classifying existing data. Generative AI produces net-new novel content.",
      },
      {
        id: "q-ai-3",
        topic: "Design Thinking & Empathy Mapping for AI",
        difficulty: "Medium",
        question: "What are the four primary quadrants recorded in an Empathy Map during the design thinking process?",
        options: [
          "Buy, Sell, Trade, Hold",
          "Says, Thinks, Does, Feels",
          "HTML, CSS, JavaScript, SQL",
          "Input, Processing, Output, Storage",
        ],
        answerIndex: 1,
        explanation:
          "An Empathy Map organizes user research into four essential human quadrants: what the user Says, Thinks, Does, and Feels.",
        source_quote:
          "Empathy Mapping: Visualizing what users Say, Think, Do, and Feel to uncover unmet emotional and functional needs.",
      },
      {
        id: "q-ai-4",
        topic: "MVP, AI Monetization & API Security",
        difficulty: "Hard",
        question: "Where should commercial AI API keys (e.g., OpenAI / Gemini) ALWAYS be stored to maintain security?",
        options: [
          "In the client-side JavaScript bundle for public access",
          "Hardcoded directly into GitHub public repositories",
          "In server-side environment variables (.env) and never exposed to the client browser",
          "In the user's browser localStorage without encryption",
        ],
        answerIndex: 2,
        explanation:
          "API keys grant billing and model access; exposing them in client code leads to quota theft and security compromise. They must stay server-side.",
        source_quote:
          "API Key Security: Never expose keys in client-side code; always use server environment variables (.env) and backend proxies.",
      },
      {
        id: "q-ai-5",
        topic: "AI in Social Media, Chatbots & Deepfake Risks",
        difficulty: "Medium",
        question: "What is a major production risk of ungrounded customer service AI chatbots?",
        options: [
          "Chatbots cannot speak English",
          "Chatbots can hallucinate false facts and commitments that bind the company legally",
          "Chatbots consume no electricity",
          "Chatbots are only legal in Europe",
        ],
        answerIndex: 1,
        explanation:
          "Ungrounded chatbots frequently hallucinate non-existent company policies or discounts, leading to direct legal liability (e.g. Air Canada court ruling).",
        source_quote:
          "Risks: Deep fake content, Fake news generation, Bot networks, Algorithm manipulation.",
      },
    ];

    // For 15 mins: Provide 4 Core High-Yield Topics (Must-Pass Pack!)
    const topicCount = durationMinutes === 15 ? 4 : aiTopics.length;
    const qCount = durationMinutes === 15 ? 4 : aiQuestions.length;

    return {
      topics: aiTopics.slice(0, topicCount),
      questions: aiQuestions.slice(0, qCount),
      isFallback: true,
    };
  }

  // 2. DEADLOCKS / OS SYLLABUS
  if (lower.includes("deadlock") || lower.includes("coffman") || lower.includes("banker")) {
    const allTopics: RevisionTopic[] = [
      {
        id: "topic-coffman",
        topic: "Deadlock 4 Coffman Conditions",
        importance: 5,
        gtuYieldLabel: "GTU 7 Marks Guaranteed",
        definition:
          "Four conditions that MUST happen together for a system to be deadlocked: Mutual Exclusion, Hold & Wait, No Preemption, and Circular Wait.",
        key_points: [
          "Mutual Exclusion: Resource can only be held by ONE process at a time.",
          "Hold and Wait: Process is holding at least 1 resource and waiting for another.",
          "No Preemption: OS cannot forcefully snatch resources; process must release voluntarily.",
          "Circular Wait: Process P0 waits for P1, P1 waits for P2... and Pn waits for P0 in a closed loop.",
        ],
        formula_or_code: "// Coffman Check:\nif (mutualExclusion && holdAndWait && noPreemption && circularWait) {\n    systemState = DEADLOCK;\n}",
        remember_this:
          "Memory Trick: 'M-H-N-C' -> 'My Head Needs Chai' (Mutual Exclusion, Hold-wait, No preemption, Circular wait).",
        reality_check:
          "Reality Check: In modern database engines (like MySQL InnoDB or PostgreSQL), deadlocks occur when two concurrent transactions lock rows in reverse order. The DB engine runs an automatic deadlock detector and violently aborts (rolls back) one transaction to save the server.",
        exam_tip:
          "GTU asks: 'Enlist and explain 4 Coffman conditions with neat sketch' (7 Marks).",
        source_quote:
          "Deadlock can arise if and only if all four conditions hold simultaneously: Mutual Exclusion, Hold and Wait, No Preemption, Circular Wait.",
      },
      {
        id: "topic-banker",
        topic: "Banker's Algorithm & Safe State",
        importance: 5,
        gtuYieldLabel: "GTU 7 Marks Numerical",
        definition:
          "Deadlock avoidance algorithm proposed by Dijkstra that simulates resource allocation to test if a safe sequence exists.",
        key_points: [
          "Safe State: A state where every process can complete without causing deadlock.",
          "Formula: Need[i, j] = Max[i, j] - Allocation[i, j].",
          "Simulate allocation only if Request <= Need and Request <= Available.",
        ],
        formula_or_code: "Need[i][j] = Max[i][j] - Allocation[i][j];\nif (Request[i] <= Need[i] && Request[i] <= Available) {\n    // Simulate allocation & verify Safe State\n}",
        remember_this:
          "Bank Analogy: A bank never lends cash unless it knows all customers can eventually be repaid in some sequence.",
        reality_check:
          "Reality Check: Banker's algorithm is rarely used in generic operating systems (Windows/Linux) because processes almost never declare their maximum future resource needs in advance. Instead, OSes use OOM killers (Out-Of-Memory killers) to terminate memory-hogging processes.",
        exam_tip:
          "Always draw the Allocation, Max, Available, and Need matrix table clearly to score full 7 marks.",
        source_quote:
          "Need[i, j] = Max[i, j] - Allocation[i, j]. If Request_i <= Need_i and Request_i <= Available, test allocation hypothetically.",
      },
      {
        id: "topic-sjf",
        topic: "Shortest Job First (SJF) Scheduling",
        importance: 4,
        gtuYieldLabel: "GTU 4 Marks Numerical/Theory",
        definition:
          "CPU scheduling algorithm that assigns the CPU to the process with the smallest upcoming burst time.",
        key_points: [
          "Provably optimal: gives the minimum average waiting time among all non-preemptive algorithms.",
          "Preemptive version is called SRTF (Shortest Remaining Time First).",
          "Drawback: Starvation for long processes if shorter jobs continuously arrive.",
        ],
        formula_or_code: "Avg_Wait_Time = (Sum of all process wait times) / Total_Processes;",
        remember_this:
          "Tea Stall Queue: Serving the customer who only wants 1 cutting chai first minimizes the average wait time for the whole crowd.",
        reality_check:
          "Reality Check: Pure SJF cannot be implemented in general OSes because the CPU cannot predict the exact future burst length of an arbitrary user program before running it. Real OSes use Exponential Average Estimation (Tau_{n+1} = alpha * t_n + (1-alpha) * Tau_n).",
        exam_tip:
          "GTU asks: 'Explain SJF with Gantt chart and calculate Average Turnaround Time'.",
        source_quote:
          "SJF is proven to be optimal because it yields the minimum average waiting time for a given set of processes.",
      },
      {
        id: "topic-rr",
        topic: "Round Robin (RR) CPU Scheduling",
        importance: 4,
        gtuYieldLabel: "GTU 7 Marks Numerical",
        definition:
          "Preemptive scheduling designed for time-sharing systems where each process gets a fixed time slice (Time Quantum).",
        key_points: [
          "Ready queue works as a FIFO circular queue.",
          "Time Quantum (typically 10-100ms) decides responsiveness.",
          "If quantum is too large, RR behaves like FCFS. If too small, context switch overhead ruins CPU performance.",
          "Rule: ~80% of CPU bursts should be shorter than the time quantum.",
        ],
        formula_or_code: "Context_Switch_Overhead = (Total_Switches * Switch_Time_Penalty);",
        remember_this:
          "Cricket Batting Practice: Each batsman gets 6 balls (1 over) to bat before passing the bat to the next teammate in rotation.",
        reality_check:
          "Reality Check: Modern Linux uses the Completely Fair Scheduler (CFS) which is an advanced red-black tree evolution of Round Robin, tracking 'vruntime' (virtual runtime) for nanosecond CPU fairness.",
        exam_tip:
          "Practice drawing the Gantt chart with time increments of Quantum; verify completion time calculation.",
        source_quote:
          "Every process gets a small fixed slice of CPU time known as a 'Time Quantum'. The ready queue is treated as a FIFO circular queue.",
      },
    ];

    const allQuestions: QuizQuestion[] = [
      {
        id: "q-coffman-1",
        topic: "Deadlock 4 Coffman Conditions",
        difficulty: "Easy",
        question: "Which Coffman condition states that resources cannot be forcefully taken away from a process?",
        options: ["Mutual Exclusion", "No Preemption", "Hold and Wait", "Circular Wait"],
        answerIndex: 1,
        explanation: "No Preemption means a resource can only be released voluntarily by the process holding it.",
        source_quote: "No Preemption: Resources cannot be forcibly taken away from a process. They can only be released voluntarily.",
      },
      {
        id: "q-coffman-2",
        topic: "Deadlock 4 Coffman Conditions",
        difficulty: "Medium",
        question: "How many Coffman conditions must hold simultaneously for a deadlock to occur?",
        options: ["At least 1", "Any 2", "At least 3", "All 4 simultaneously"],
        answerIndex: 3,
        explanation: "Deadlock can arise IF AND ONLY IF all four Coffman conditions hold at the exact same time.",
        source_quote: "Deadlock can arise if and only if all four conditions hold simultaneously.",
      },
      {
        id: "q-banker-1",
        topic: "Banker's Algorithm & Safe State",
        difficulty: "Medium",
        question: "In Banker's Algorithm, what is the formula to calculate the Need matrix?",
        options: ["Need = Max + Allocation", "Need = Max - Allocation", "Need = Allocation - Available", "Need = Max - Available"],
        answerIndex: 1,
        explanation: "Need is calculated as Max - Allocation.",
        source_quote: "Formula: Need[i, j] = Max[i, j] - Allocation[i, j]",
      },
      {
        id: "q-sjf-1",
        topic: "Shortest Job First (SJF) Scheduling",
        difficulty: "Easy",
        question: "What is the primary operational advantage of SJF scheduling?",
        options: [
          "Eliminates context switches",
          "Yields the minimum average waiting time for a given set of processes",
          "Prevents starvation of long jobs",
          "Gives equal CPU time to every user",
        ],
        answerIndex: 1,
        explanation: "SJF is mathematically optimal for minimum average waiting time.",
        source_quote: "SJF is proven to be optimal because it yields the minimum average waiting time for a given set of processes.",
      },
    ];

    // For 15 min: Provide all 4 core topics so the student has the full pass pack!
    return {
      topics: allTopics,
      questions: allQuestions,
      isFallback: true,
    };
  }

  // 3. DYNAMIC ARBITRARY NOTES PARSER
  const lines = material
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const sections: { title: string; body: string[] }[] = [];
  let currentTitle = "Core Topic";
  let currentBody: string[] = [];

  for (const line of lines) {
    if (
      line.match(/^[0-9]+[\.\)]\s*(.+)/) ||
      line.startsWith("Chapter") ||
      line.startsWith("#") ||
      (line.toUpperCase() === line && line.length > 4 && line.length < 50)
    ) {
      if (currentBody.length > 0) {
        sections.push({ title: currentTitle, body: currentBody });
        currentBody = [];
      }
      currentTitle = line.replace(/^[#0-9\.\)\s]+/, "").trim();
    } else {
      currentBody.push(line);
    }
  }
  if (currentBody.length > 0) {
    sections.push({ title: currentTitle, body: currentBody });
  }

  const generatedTopics: RevisionTopic[] = sections.slice(0, 5).map((sec, idx) => {
    const key_points = sec.body
      .filter((b) => b.length > 10)
      .slice(0, 4)
      .map((b) => b.replace(/^[-*•]\s*/, ""));
    const definition = sec.body[0] || "Key concept from your revision notes.";
    const source_quote = sec.body[0] || sec.title;

    return {
      id: `topic-${idx + 1}`,
      topic: sec.title || `Topic ${idx + 1}`,
      importance: idx === 0 ? 5 : ((4 - (idx % 3)) as 3 | 4 | 5),
      gtuYieldLabel: idx === 0 ? "GTU 7-Mark Frequent" : "3-Mark Short Question",
      definition: definition.length > 140 ? definition.substring(0, 137) + "..." : definition,
      key_points: key_points.length > 0 ? key_points : [definition],
      formula_or_code: null,
      remember_this: `Memory Anchor: Focus on how ${sec.title} connects to the big picture in the syllabus.`,
      reality_check: `Reality Check: In production IT systems, failing to properly implement ${sec.title} leads to bugs, scaling bottlenecks, or security audits.`,
      exam_tip: "GTU frequently asks for definitions or comparison tables on this concept.",
      source_quote,
    };
  });

  const generatedQuestions: QuizQuestion[] = generatedTopics.slice(0, 4).map((t, idx) => {
    return {
      id: `quiz-gen-${idx + 1}`,
      topic: t.topic,
      difficulty: idx % 2 === 0 ? "Easy" : "Medium",
      question: `According to your study notes on ${t.topic}, which statement is accurate?`,
      options: [
        t.definition,
        `It is completely unrelated to ${t.topic}`,
        `It cannot be applied in computer systems`,
        `It only executes when an error occurs`,
      ],
      answerIndex: 0,
      explanation: `Directly supported by your notes: "${t.definition}"`,
      source_quote: t.source_quote,
    };
  });

  return {
    topics: generatedTopics,
    questions: generatedQuestions,
    isFallback: true,
  };
}

export async function runGeminiSprintPipeline(
  params: GenerateSprintParams
): Promise<GenerateSprintResult> {
  const apiKey = params.apiKey || process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey.trim() === "") {
    return generateFallbackSession(params.rawMaterial, params.durationMinutes, params.syllabusOrMarks);
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.2,
      },
    });

    let topicTargetCount = 4; // At least 4 topics even for 15 min so student has a must-pass pack!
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
1. Split and extract the top ${topicTargetCount} high-yield topics to pass the exam.
2. For each topic:
   - "topic": Clear name.
   - "importance": integer 1-5 (5 = 7-mark question).
   - "gtuYieldLabel": string like "GTU 7 Marks Guaranteed" or "3 Marks Definition".
   - "definition": 1-2 lines, crystal-clear simple English.
   - "key_points": array of 3-5 punchy strings.
   - "formula_or_code": string or null if not applicable.
   - "remember_this": short memory trick, mnemonic, or real-life analogy.
   - "reality_check": real-world software engineering reality check (what happens in production software / why it matters in real companies).
   - "exam_tip": teacher advice on how GTU asks this in paper.
   - "source_quote": exact verbatim sentence from the student notes.
3. Generate ${questionTargetCount} MCQs strictly from the material:
   - "topic": Topic name.
   - "difficulty": "Easy" | "Medium" | "Hard".
   - "question": string.
   - "options": array of exactly 4 strings.
   - "answerIndex": integer 0, 1, 2, or 3.
   - "explanation": concise explanation of why the option is correct and others false.
   - "source_quote": exact verbatim sentence proving the answer.

JSON RESPONSE SCHEMA:
{
  "topics": [
    {
      "id": "t1",
      "topic": "...",
      "importance": 5,
      "gtuYieldLabel": "...",
      "definition": "...",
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

    const response = await model.generateContent(prompt);
    const text = response.response.text();
    const parsed = extractAndParseJSON(text);

    if (
      parsed &&
      Array.isArray(parsed.topics) &&
      parsed.topics.length > 0 &&
      Array.isArray(parsed.questions)
    ) {
      const topics: RevisionTopic[] = parsed.topics.map((t: any, i: number) => ({
        ...t,
        id: t.id || `topic-${i + 1}`,
        importance: Math.min(5, Math.max(1, Number(t.importance) || 3)) as 1 | 2 | 3 | 4 | 5,
        key_points: Array.isArray(t.key_points) ? t.key_points : [t.definition || ""],
      }));

      const questions: QuizQuestion[] = parsed.questions.map((q: any, i: number) => ({
        ...q,
        id: q.id || `q-${i + 1}`,
        answerIndex: typeof q.answerIndex === "number" ? q.answerIndex : 0,
        options: Array.isArray(q.options) && q.options.length === 4 ? q.options : ["Option A", "Option B", "Option C", "Option D"],
      }));

      return { topics, questions, isFallback: false };
    }

    throw new Error("Invalid JSON structure returned by Gemini");
  } catch (error) {
    console.warn("Gemini API call failed, falling back to local expert pipeline:", error);
    return generateFallbackSession(params.rawMaterial, params.durationMinutes, params.syllabusOrMarks);
  }
}
