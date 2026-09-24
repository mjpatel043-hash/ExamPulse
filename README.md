# ⚡ ExamPulse — The Night-Before Exam Revision Desk

<div align="center">

![ExamPulse Logo](https://img.shields.io/badge/Exam-Pulse-FFD43B?style=for-the-badge&logo=target&logoColor=black)
[![Next.js](https://img.shields.io/badge/Next.js-14.2-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-CSS-06B6D4?style=for-the-badge&logo=tailwind_css)](https://tailwindcss.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)

**Crafted for GTU Diploma IT Students (Semester 4/5)**  
*Turn 200-page syllabus documents into a timed, must-pass revision session with interactive cards, instant audio read-aloud, and self-testing pressure quizzes.*

[⚡ Live Web Demo](https://framework-sizes-euros-became.trycloudflare.com) • [✨ Key Features](#-features) • [🚀 Quick Start](#-quick-start) • [📖 Revision Flow](#-revision-workflow) • [👨‍💻 Author](#-author)

</div>

---

## 🎯 Problem It Solves

Diploma IT students revising the night before an exam are overwhelmed by lengthy textbook PDFs, raw lecture PPTs, and fragmented notes. They don't know:
1. Which core topics are guaranteed to carry marks in the GTU paper.
2. How to revise efficiently in the limited hours remaining (15m, 30m, or 60m).
3. Where their knowledge gaps are before entering the exam hall.

**ExamPulse fixes this instantly.** Upload any document (`.pdf`, `.docx`, `.pptx`, `.ppt`, `.doc`, `.txt`) or paste your syllabus, choose your sprint time, and ExamPulse generates a laser-focused revision deck with strict source-grounded quiz verification.

---

## ✨ Features

### 📑 Universal Document Ingestion
- Reads `.pdf`, `.docx`, `.pptx`, `.ppt`, `.doc`, `.txt`, and `.md` files.
- Built-in Node.js child extraction worker using `officeparser` and `mammoth` for speed and zero memory leaks.
- 1-Click quick load for **GTU Mid-Semester AI Product Design (DI05016021)** syllabus.

### 🎫 Chunky Tear-Off Sprint Tickets
- **15-Min Must-Pass Crash**: 4–5 ultra-critical concepts needed to pass.
- **30-Min Power Sprint**: Balanced theory, formulas, and working code snippets.
- **60-Min Deep Revision**: Comprehensive syllabus breakdown with edge cases.

### 🗂️ Interactive Index Revision Cards
- **Plain English Definitions**: Simple analogies without textbook jargon.
- **Yellow Highlighter Memory Tricks**: Quick mnemonics to retain concepts instantly.
- **Teacher Red-Pen Exam Tips**: GTU marking scheme warnings and pitfalls to avoid.
- **🌐 Real-World Reality Checks**: How each technology actually operates in real software production.
- **Working Code & Formulas**: Clean, copyable snippets (Python, Java, C++, SQL).
- **🔊 Voice Read-Aloud**: Web Speech API teacher voice reads your notes while you rest your eyes.
- **🖨️ 1-Page Cheat Sheet PDF**: Formatted clean printable summary for last-minute reading.
- **📱 Mobile Swipe & Arrow Nav**: Flip cards with `←` / `→` keys or swipe thumb on phones.

### ⏱️ Analog Exam Stopwatch & Synthesizer Sound Effects
- Web Audio API synthesizer for retro tactile sound effects:
  - Rubber stamp thuds (`CORRECT ✓` / `INCORRECT ✗`)
  - Mechanical clock ticks
  - Cheerful bell chimes
  - Crisp paper flips
- Sound mute toggle (`🔔` / `🔇`) and countdown timer ring.

### 🎯 Strictly Source-Grounded Pressure Quiz
- Questions are strictly generated from your uploaded notes — no hallucinated facts.
- Instant red-ink rubber stamp evaluation.
- Direct quote citations from your source document for every answer explanation.

### 🔄 Scorecard & Automated "Fix My Weak Topics" Feedback Loop
- Rubber-stamp evaluation (`ACE_IT`, `PASS_READY`, `NEEDS_REVISION`).
- Isolates missed questions and creates a target re-revision deck covering *only* your weak areas.

### 🌓 Dual Aesthetic Themes
- ☀️ **Notebook Paper**: Cream paper background, faint blue ruled lines, red margin, and handwritten teacher notes.
- 🌙 **Chalkboard Night**: Dark slate green classroom blackboard with high-contrast chalk-yellow and white accents (gentle on late-night eyes).

---

## 🏗️ Architecture

```mermaid
graph TD
    A[Student Uploads PDF / DOCX / PPTX / Text] --> B[Server Document Extraction Worker]
    B --> C[Gemini AI / GTU Pipeline Engine]
    C --> D[Ranked Topic Pack & Source-Grounded MCQs]
    D --> E[Interactive Revision Desk]
    E -->|Hero Stopwatch + Audio FX + Voice| F[Exam Cards: Definition + Tip + Reality Check]
    F --> G[Source-Grounded MCQ Quiz]
    G --> H[Rubber-Stamp Scorecard]
    H -->|Missed Questions Detected| I[Fix My Weak Topics Loop]
    I --> E
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ installed on your computer.

### 1. Clone the repository
```bash
git clone https://github.com/mjpatel043-hash/Exampulse.git
cd Exampulse
```

### 2. Install dependencies
```bash
npm install
```

### 3. Run development server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Build and Run Production
```bash
npm run build
npm start
```

---

## 🌐 Deploy to Vercel (Free 24/7 Hosting)

1. Fork or push this repository to your GitHub account: `https://github.com/mjpatel043-hash/Exampulse`
2. Go to [vercel.com](https://vercel.com) and log in with GitHub.
3. Click **"New Project"** and select **`Exampulse`**.
4. Click **"Deploy"**!
5. Your app will be live 24/7 on a URL like `https://exampulse.vercel.app`.

---

## 🛠️ Tech Stack

- **Framework**: [Next.js 14](https://nextjs.org/) (App Router, Server Components & Route Handlers)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) with custom notebook & chalkboard design tokens
- **Typography**: Space Grotesk, DM Serif Display, Kalam (Handwriting), JetBrains Mono
- **Audio Engine**: Web Audio API Sound Synthesizer + Web Speech API Synthesis
- **Parsing Engine**: `officeparser`, `mammoth`, `pdf-parse` in an isolated Node child process
- **AI Core**: Google Gemini 1.5 Flash API with local GTU syllabus fallback

---

## 👨‍💻 Author

**MJ Patel**
- GitHub: [@mjpatel043-hash](https://github.com/mjpatel043-hash)
- Email: [mjpatel043@gmail.com](mailto:mjpatel043@gmail.com)

---

<div align="center">
⭐ Star this repo if it helped you pass your exams! ⭐
</div>
