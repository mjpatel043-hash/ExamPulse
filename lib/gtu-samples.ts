import { GTUSampleNote } from "./types";

export const GTU_SAMPLE_NOTES: GTUSampleNote[] = [
  {
    id: "gtu-ai-product-sem5",
    title: "AI Product Design: Mid-Sem Syllabus (GP Gandhinagar)",
    subject: "AI Product Design",
    code: "DI05016021 (Sem 5 IT)",
    summary: "Mid-Sem Portion: Ch 1 (GenAI & LLMs), Ch 2 (Design Thinking & Personas), Ch 3 (MVP & APIs), Ch 4 (Chatbots & Deepfakes).",
    syllabusHint: "Government Polytechnic Gandhinagar IT Dept. Portion: Chapters 1 to 4, 5.1 & 6.1.1.",
    notesContent: `GOVERNMENT POLYTECHNIC GANDHINAGAR
Information Technology Department
MID-SEMESTER SYLLABUS – SEMESTER 5
Subject: AI Product Design | Subject Code: DI05016021
Academic Year: 2026–27 | Portion: Chapter 1 to 4, 5.1 and 6.1.1

CHAPTER 1: FUNDAMENTALS OF AI PRODUCTS & EMERGING AI SYSTEMS
1.1 Introduction to AI products
1.2 Difference between AI tool and AI product: An AI tool performs an isolated task (e.g. grammar check), whereas an AI product delivers an end-to-end solution with continuous learning and user workflow integration.
1.3 4 Core Components of AI systems:
- Data: Training datasets, runtime user inputs, feature representations.
- Model: Mathematical algorithms (e.g., Transformer, LLM, Classifier) predicting outputs.
- Interface: UI/UX allowing human users to interact, prompt, and inspect outputs.
- Feedback loop: User feedback (likes, edits, corrections) used to fine-tune and retrain the model.
1.4 Overview of Generative AI: AI that creates new content (text, code, image, audio) rather than just classifying existing data.
1.5 Introduction to Large Language Models (LLMs): Transformer models trained on vast text corpora to understand semantics and generate human-like text.
1.6 Types of AI models: Text, Image, Speech, Embeddings.
1.7 Generative AI vs Analytical AI: Analytical AI analyzes patterns in existing data to classify or predict (e.g. spam filter, fraud detection). Generative AI produces net-new novel content.
1.8 AI model selection: Choosing latency, accuracy, cost per token, and context window.
1.9 Multi-Agent AI: Systems where multiple specialized AI agents collaborate with distinct roles.
1.10 Human-in-the-loop systems (HITL): Critical workflows where humans review, approve, or correct AI outputs before execution.

CHAPTER 2: DESIGN THINKING & HUMAN-CENTRED AI
2.1 Introduction to Design Thinking (5 Stages: Empathize, Define, Ideate, Prototype, Test).
2.2 Empathy Mapping: Visualizing what users Say, Think, Do, and Feel to uncover unmet emotional and functional needs.
2.3 User Persona Development: Semi-fictional representations of ideal users based on behavioral data and goals.
2.4 Problem Statement Writing: Point of View (POV) formula: [User] needs [Need] because [Surprising Insight].
2.5 Customer Journey Mapping: Timeline of user touchpoints, emotions, and friction areas across the product experience.
2.6 UX Principles for AI: Transparent confidence levels, graceful degradation, forgiving input error handling, clear feedback mechanisms.
2.7 Explainable AI (XAI): Providing human-understandable rationale for why an AI decision was reached.

CHAPTER 3: AI PRODUCT STRATEGY & OPENAI INTEGRATION
3.1 Minimum Viable Product (MVP): The simplest version of a product released to validate customer hypotheses with least development effort.
3.2 AI Monetization Models: Subscription (SaaS), Pay-per-token/usage, Freemium with premium AI tiers.
3.3 API Concept: Application Programming Interface allowing software components to communicate via standard HTTP requests.
3.4 AI APIs & Tokens: OpenAI/Gemini API endpoints, prompt tokens, completion tokens, rate limits, and context window limits.
3.5 API Key Security: Never expose keys in client-side code; always use server environment variables (.env) and backend proxies.
3.6 Cost Awareness: Calculating cost = (Input Tokens * Price) + (Output Tokens * Price).

CHAPTER 4: AI IN SOCIAL MEDIA & DIGITAL EXPERIENCE
4.1 AI Recommendation Systems: Collaborative filtering and content-based filtering algorithms.
4.2 AI Chatbots: Conversational agents handling customer queries, intent recognition, retrieval-augmented generation (RAG).
4.3 Risks: Deepfakes, synthetic misinformation, hallucinated answers, bot networks, privacy violations.
4.4 Prototyping Tools: No-code AI tools, prompt engineering playgrounds, interactive Figma UI prototypes.
CHAPTER 5 & 6: Data Privacy Concepts & Data Breaches.`,
  },
  {
    id: "gtu-os-sem4",
    title: "OS: Deadlocks & Process Scheduling",
    subject: "Operating Systems",
    code: "GTU 4341601",
    summary: "Deadlock 4 Coffman conditions, Banker's algorithm safe state, CPU scheduling (Round Robin & SJF).",
    syllabusHint: "Unit 3 (Deadlocks): 7 Marks question guaranteed. Unit 2 (CPU Scheduling): 7 Marks numerical question.",
    notesContent: `GTU DIPLOMA IT - SEMESTER 4
SUBJECT: OPERATING SYSTEMS (4341601)
CHAPTER 3: DEADLOCKS & CHAPTER 2: CPU SCHEDULING ALGORITHMS

1. WHAT IS A DEADLOCK?
A deadlock is a situation where two or more processes are unable to proceed because each is waiting for a resource that the other process holds.

2. COFFMAN CONDITIONS (4 NECESSARY CONDITIONS FOR DEADLOCK):
Deadlock can arise if and only if all four conditions hold simultaneously:
- Mutual Exclusion: At least one resource must be non-shareable. Only one process can use the resource at a time.
- Hold and Wait: A process must currently be holding at least one resource and waiting to acquire additional resources held by other processes.
- No Preemption: Resources cannot be forcibly taken away from a process. They can only be released voluntarily.
- Circular Wait: A closed chain of processes exists such that each process holds at least one resource needed by the next process in the chain.

3. DEADLOCK AVOIDANCE: BANKER'S ALGORITHM
Proposed by Dijkstra. Checks whether allocating resources leaves the system in a "Safe State".
Formula: Need[i, j] = Max[i, j] - Allocation[i, j].

4. CPU SCHEDULING: SHORTEST JOB FIRST (SJF) & ROUND ROBIN (RR)
- SJF: Allocates CPU to process with smallest CPU burst time; optimal minimum average waiting time.
- Round Robin: Uses fixed Time Quantum in a circular FIFO ready queue.`,
  },
  {
    id: "gtu-dbms-sem4",
    title: "DBMS: ACID Properties & Normalization",
    subject: "Database Management Systems",
    code: "GTU 4341602",
    summary: "ACID transaction guarantees, 1NF, 2NF, 3NF normal forms, SQL Joins & Integrity Constraints.",
    syllabusHint: "Unit 4 (Transactions & ACID): 7 Marks question. Unit 3 (Normalization): 7 Marks question.",
    notesContent: `GTU DIPLOMA IT - SEMESTER 4
SUBJECT: DATABASE MANAGEMENT SYSTEMS (4341602)
CHAPTER 4: TRANSACTIONS & CHAPTER 3: NORMALIZATION

1. WHAT IS A TRANSACTION?
A transaction is a logical unit of database processing that includes one or more database operations (READ, WRITE, UPDATE, DELETE).

2. ACID PROPERTIES:
- Atomicity: "All or Nothing" rule. Either all operations commit, or in case of failure, all changes roll back.
- Consistency: Transforms database from one valid state to another, preserving integrity constraints.
- Isolation: Concurrent transactions execute independently without interference.
- Durability: Once committed, updates persist permanently on non-volatile disk.

3. NORMALIZATION:
- 1NF: Atomic values only, no repeating groups.
- 2NF: 1NF + No partial dependency (non-prime attributes depend on whole primary key).
- 3NF: 2NF + No transitive dependency (non-prime cannot depend on non-prime).`,
  },
  {
    id: "gtu-java-sem4",
    title: "Java: OOP, Exceptions & Multithreading",
    subject: "Advanced Java Programming",
    code: "GTU 4341603",
    summary: "Overloading vs Overriding, Exception handling hierarchy (try-catch-finally), Interface vs Abstract class.",
    syllabusHint: "Unit 3 (Exception Handling): 4 Marks short question. Unit 2 (Inheritance & Polymorphism): 7 Marks distinction table.",
    notesContent: `GTU DIPLOMA IT - SEMESTER 4
SUBJECT: ADVANCED JAVA PROGRAMMING (4341603)
CHAPTER 2: INHERITANCE & POLYMORPHISM, CHAPTER 3: EXCEPTION HANDLING

1. METHOD OVERLOADING vs METHOD OVERRIDING
- Overloading: Same class, same name, different parameters. Compile-time polymorphism.
- Overriding: Subclass and superclass, exact same signature and return type. Runtime polymorphism.

2. EXCEPTION HANDLING IN JAVA
- try: Encloses code that might throw exceptions.
- catch: Handles the specific exception thrown.
- finally: Always executes for cleanup (e.g. closing resources).
- throw: Explicitly throws an exception object.
- throws: Declared in method signature to inform caller.`,
  },
];
