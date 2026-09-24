import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SPRINT NOTES — Exam Night Revision Desk",
  description:
    "Solo-student exam revision tool for GTU Diploma IT students. Sprints, index cards, strict source-grounded quizzes, and weak-topic revision.",
  icons: {
    icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>📝</text></svg>",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Kalam:wght@400;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Space+Mono:ital,wght@0,400;0,700;1,400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans antialiased bg-graph-paper min-h-screen selection:bg-highlighter selection:text-ink">
        {children}
      </body>
    </html>
  );
}
