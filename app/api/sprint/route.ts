import { NextRequest, NextResponse } from "next/server";
import { GeminiPipelineError, runGeminiSprintPipeline } from "@/lib/ai-pipeline";
import { SprintDuration } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    let body: any;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const { rawMaterial, durationMinutes, syllabusOrMarks } = body || {};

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

    // Check for custom client header key
    const customKey = req.headers.get("x-gemini-key")?.trim() || undefined;

    const result = await runGeminiSprintPipeline({
      rawMaterial: rawMaterial.trim(),
      durationMinutes: duration,
      syllabusOrMarks: typeof syllabusOrMarks === "string" ? syllabusOrMarks.trim() : undefined,
      apiKey: customKey,
      strictCustomKey: Boolean(customKey),
    });

    return NextResponse.json({
      success: true,
      topics: result.topics,
      questions: result.questions,
      isFallback: result.isFallback || false,
      engine: result.engine || (result.isFallback ? "fallback" : "gemini"),
      ...(result.modelUsed ? { modelUsed: result.modelUsed } : {}),
      ...(result.fallbackReason ? { fallbackReason: result.fallbackReason } : {}),
      ...(result.warnings ? { warnings: result.warnings } : {}),
    });
  } catch (err: any) {
    if (err instanceof GeminiPipelineError) {
      return NextResponse.json(
        {
          error: err.message,
          code: err.code,
        },
        { status: err.statusCode }
      );
    }

    console.error("Sprint API Route Error:", err);
    return NextResponse.json(
      {
        error: "Failed to generate sprint session. Please check your notes format and try again.",
      },
      { status: 500 }
    );
  }
}
