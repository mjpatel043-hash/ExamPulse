import { NextRequest, NextResponse } from "next/server";
import { runGeminiSprintPipeline } from "@/lib/ai-pipeline";
import { SprintDuration } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { rawMaterial, durationMinutes, syllabusOrMarks } = body;

    // Validate material
    if (!rawMaterial || typeof rawMaterial !== "string" || rawMaterial.trim().length < 30) {
      return NextResponse.json(
        {
          error: "Your notes seem too short! Please paste at least 1–2 paragraphs of study material or click a sample GTU subject below.",
        },
        { status: 400 }
      );
    }

    // Validate duration
    const validDurations: SprintDuration[] = [15, 30, 60];
    const duration = validDurations.includes(Number(durationMinutes) as SprintDuration)
      ? (Number(durationMinutes) as SprintDuration)
      : 15;

    // Check for custom client header key or server .env key
    const customKey = req.headers.get("x-gemini-key") || undefined;

    const result = await runGeminiSprintPipeline({
      rawMaterial: rawMaterial.trim(),
      durationMinutes: duration,
      syllabusOrMarks: typeof syllabusOrMarks === "string" ? syllabusOrMarks.trim() : undefined,
      apiKey: customKey,
    });

    return NextResponse.json({
      success: true,
      topics: result.topics,
      questions: result.questions,
      isFallback: result.isFallback || false,
    });
  } catch (err: any) {
    console.error("Sprint API Route Error:", err);
    return NextResponse.json(
      {
        error: "Failed to generate sprint session. Please check your notes format and try again.",
        details: err?.message || String(err),
      },
      { status: 500 }
    );
  }
}
